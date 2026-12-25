// npm run whole [-- 2.2 s1] [--at 2] [--diff easy]   every chapter from its first step to its last in the real page, with everything but the drawing:
// the rules, the view, the eye, the sound, the words on the screen. What it looks for: an error, an eye or a hero that is nowhere, a chapter that does not end.
// A gift is fumbled on purpose now and then, because faults hide where a test player never goes wrong.
import { open, until } from './browser.mjs'; import { record } from './record.mjs'; import { READY } from '../src/chapters/index.js';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, ids = a.filter((x, i) => READY.includes(x) && !/^--/.test(a[i - 1] || '')), diff = opt('diff', 'medium'), todo = ids.length ? [...ids] : [...READY], rows = [];
async function part() {
  while (todo.length) {
    const id = todo.shift(), T = await open({ w: 320, h: 180 }), p = T.page; let r; try {
      await p.goto(T.url); await until(p, () => window.app && app.menus.open, 120); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
      await p.evaluate(([c, d]) => { app.set.warn = false; app.playing = false; app.me = app.fresh(d); app.me.made = 5000; app.play(c); }, [id, diff]); await until(p, () => app.playing, 200);
      await p.evaluate(async () => { app.draw = false; const { Bot } = await import('/src/sim/bot.js'), b = new Bot('family', 1, 0); b.skips = true; let n = 0; app.robot = (g) => { const i = b.think(g), k = Math.floor(n++ / 45); if (k % 23 === 7 && !(g.s.scene && g.s.scene.lock)) { i.rb = i.a = i.y = 0; } return i; }; window.odd = []; app.frame2 = app.frame; app.frame = () => 0; });
      for (let k = 0; k < +opt('turns', 60); k++) {
        r = await p.evaluate(async () => {
          // whoever is left out of the drawing because they are out of the picture must really be out of it, every bone of them
          const T3 = window.T3 = window.T3 || await import('three'), left = (v) => { v.scene.updateMatrixWorld(); const c = v.cam3, F = new T3.Frustum().setFromProjectionMatrix(new T3.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), P = new T3.Vector3(); let who = ''; v.scene.traverseVisible((o) => { if (who || !o.isSkinnedMesh || !o.frustumCulled || F.intersectsObject(o)) return; if (o.skeleton.bones.some((b) => F.containsPoint(P.setFromMatrixPosition(b.matrixWorld)))) who = o.material.name + ' ' + P.toArray().map((x) => x.toFixed(1)).join(' '); }); window.seen = (window.seen || 0) + 1; return who; };
          const inp = () => [{ mx: 0, my: 0, lx: 0, ly: 0, a: 0, b: 0, x: 0, y: 0, menu: {} }], fine = (v) => Number.isFinite(v.x + v.y + v.z); try { for (let n = 0; n < 900 && app.playing && !app.menus.open; n++) {
            app.tick(1 / 30, inp()); const s = app.game.s, at = `${s.t.toFixed(0)} s, part ${s.beat && s.beat.i}`; if (!fine(app.view.cam3.position)) { odd.push('the eye is nowhere at ' + at); break; } for (const h of Object.values(s.heroes)) if (!fine(h) || !fine(app.view.heroes[h.id].b.root.position)) { odd.push(h.id + ' is nowhere at ' + at); break; }
            if (n % 20 === 0) { const who = left(app.view); if (who) { odd.push(`${who} is in the picture and not drawn at ${at}`); break; } }
            if (odd.length) break; if (n % 60 === 0) await new Promise((q) => setTimeout(q)); } } catch (e) { odd.push(String(e.stack).split('\n').slice(0, 3).map((l) => l.trim().replace(/http:.*?src/, 'src')).join(' < ')); }
          return { odd, over: !!app.game.s.over || !app.playing, t: app.game.s.t, beat: app.game.s.beat && app.game.s.beat.i, menu: app.menus.open };
        }); if (r.odd.length || r.over) break; if (r.menu) await p.evaluate(() => app.resume());
      }
      r.odd.push(...new Set(T.errors.filter((e) => !/404/.test(e)).map((e) => e.slice(0, 200)))); if (!r.over && !r.odd.length) r.odd.push(`not at its end after ${(r.t / 60).toFixed(0)} minutes, part ${r.beat}, ` + await p.evaluate(() => { const s = app.game.s; return JSON.stringify([s.prog.toFixed(1), s.players[0].hero, Object.values(s.heroes).map((h) => [h.id, h.x.toFixed(1), h.y.toFixed(1), h.z.toFixed(1)].join(' ')), s.vars]).slice(0, 500); }));
    } catch (e) { r = { odd: [String(e.message).split('\n')[0]], t: 0 }; }
    await T.close(); rows.push({ id, t: Math.round(r.t), odd: r.odd }); console.log(`${r.odd.length ? 'NO ' : 'ok '} ${id}  ${(r.t / 60).toFixed(1)} min  ${r.odd.join(' | ').slice(0, 400)}`);
  }
}
await Promise.all(Array.from({ length: +opt('at', 2) }, part)); if (!ids.length) record('whole-' + diff, { diff, chapters: rows }, []); process.exit(rows.every((r) => !r.odd.length) ? 0 : 1);
