// The game in the browser: one clock, the rules sixty times a second, and as many pictures as the machine can draw.
import { Game, DT } from './sim/sim.js';
import { load } from './chapters/index.js';
import { View } from './view/view.js';
import { Bot } from './sim/bot.js';
if (location.search.includes('trace')) { const e = console.error; console.error = (...a) => { e(...a, a[0] && String(a[0]).includes('NaN') ? new Error().stack.split('\n').slice(3, 9).join('|') : ''); }; }
const Q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
async function debug() {
  const id = Q.get('ch') || '1.1', ch = await load(id), g = new Game(ch, { diff: Q.get('diff') || 'medium', seed: +(Q.get('seed') || 1), players: +(Q.get('players') || 1) }); if (Q.has('cp')) g.jump(+Q.get('cp'));
  const v = new View($('#picture'), { quality: Q.get('quality') || 'high', keep: true, settings: { shake: 0, grain: true, blur: true, bright: 1 } }); window.view = v; v.debug = Q.has('trace'); window.game = g; const W = innerWidth, H = innerHeight; v.screen.size(W, H); const t0 = performance.now(); await v.load(g); const tl = performance.now() - t0;
  const bot = Q.has('bot') ? new Bot(Q.get('bot'), 1, 0) : null, secs = +(Q.get('t') || 0), stop = Q.get('until'); const run = (n) => { for (let i = 0; i < n; i++) { v.before(); g.step(bot ? [bot.think(g)] : []); const ev = g.take(); v.events(ev); if (stop && ev.some((e) => e.e === stop)) return true; if (i % 3 === 2) v.update(DT * 3, 1, false); } return false; };
  if (Q.has('look')) { v.zones.length = 1; await v.light.set(Q.get('look'), v.yawOf(0)); }
  if (Q.has('at')) { const [d, side = 0] = Q.get('at').split(',').map(Number), p = g.world.at(d, side); g.place(p.x, g.world.height(p.x, p.z), p.z, p.yaw); g.s.prog = d; v.snap(); v.cam.cut(); run(40); }
  run(Math.round(secs * 60)); if (Q.has('more')) run(+Q.get('more')); if (Q.has('view')) { const w = g.def.views[Q.get('view')]; g.s.prog = w.d; v.still(w); v.update(0, 1, false); } if (Q.has('eye')) { const n = Q.get('eye').split(',').map(Number); g.s.prog = n[0]; v.still({ d: n[0], side: n[1], up: n[2], back: 0, look: [n[3], n[4], n[5] || 0], fov: n[6] || 46 }); }
  const t1 = performance.now(); v.update(1 / 60, 1, true); v.screen.r.getContext().finish(); window.info = { load: Math.round(tl), draw: Math.round(performance.now() - t1), ...v.info(), prog: +g.s.prog.toFixed(1), beat: g.s.beat.i, foes: g.s.foes.length }; window.done = true;
}
// an address with a chapter in it is a workbench; without one it is the game
if (['ch', 'cp', 'at', 'eye', 'view', 't', 'bot'].some((k) => Q.has(k))) debug().catch((e) => { console.error(e.stack || e); window.done = true; });
else import('./ui/app.js').then(({ App }) => { const app = window.app = new App({ canvas: $('#picture'), ui: $('#ui') }); app.start(Q.get('play')); });
