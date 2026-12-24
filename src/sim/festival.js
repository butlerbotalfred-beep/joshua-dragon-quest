// What people do at a festival when nobody is making them: throw acorns at a basket, dance, mend a cart, talk to each other.
import { dist } from '../core/math.js';
import { say } from './beats.js';
import { by } from './frostpeak.js';
const TAU = Math.PI * 2;

// a stall, an acorn, and a basket that swings. o.stand and o.basket are places; o.while says when it is open
export function acornToss(c, o) {
  c.part('toss', 'prop', o.stand, { st: 'ready', on: { ready: { use: 'thrown' } }, after: { thrown: [.9, 'ready'] }, use: true, r: 1.5, see: 'tossstand', text: o.text, off: o.off }); c.part('tossbasket', 'prop', o.basket, { y: o.y + .6, r: 0, see: 'tossbasket' });
  c.parts.toss.did = (g, who) => { g.s.vars.flight = .7; g.ev('toss', { id: who }); };
  c.step((g, dt) => { const s = g.s, v = s.vars, p = s.parts.tossbasket; if (!o.while(g)) return; p.oz = Math.sin(s.t * by(g, { easy: .9, medium: 1.3, hard: 1.8 })) * 2.4; if (v.flight > 0 && (v.flight -= dt) <= 0) { const hit = Math.abs(p.oz) < by(g, { easy: 1.3, medium: .95, hard: .7 }); if (hit) v.hits = (v.hits || 0) + 1; g.ev(hit ? 'tosshit' : 'tossmiss', { n: v.hits || 0, x: o.basket.x, y: o.y + 1, z: o.basket.z + p.oz }); } });
  // when to let go, for somebody who watches the basket
  c.tossNow = (g) => { const w = by(g, { easy: .9, medium: 1.3, hard: 1.8 }); return Math.abs(Math.sin((g.s.t + .75) * w) * 2.4) < .5; };
}

// a floor to dance on. A light goes from place to place, one step to a bar; whoever keeps up is dancing. Nobody can get it wrong:
// a missed step is only a missed step. After enough good ones the whole yard joins in.
export const BAR = 60 / 138 * 3;
export function danceFloor(c, o) {
  const V = (g) => g.s.vars.floor || (g.s.vars.floor = { t: 0, n: 0, good: 0, x: o.at.x, z: o.at.z + 2, on: 0 });
  c.floorNow = V;
  c.step((g, dt) => {
    const s = g.s; if (!o.while(g)) return; const v = V(g), me = s.players.map((p) => s.heroes[p.hero]).find((h) => dist(h, o.at) < o.r); v.on = me ? 1 : 0; if (!me) { v.t = 0; return; }
    v.t += dt; if (v.t < BAR) return; v.t -= BAR; v.n++;
    if (dist(me, v) < by(g, { easy: 1.25, medium: .95, hard: .75 })) { v.good++; g.ev('dancestep', { n: v.good, x: v.x, y: o.at.y || 0, z: v.z }); if (v.good === o.need) { v.all = 1; g.ev('alldance', { x: o.at.x, y: 0, z: o.at.z }); } }
    // round the floor the way a waltz goes, now and then across it
    const a = Math.atan2(v.x - o.at.x, v.z - o.at.z) + (v.n % 8 === 0 ? 2.4 : .62), r = v.n % 4 === 3 ? o.r * .3 : o.r * .55; v.x = o.at.x + Math.sin(a) * r; v.z = o.at.z + Math.cos(a) * r; g.ev('dancemark', { n: v.n, x: v.x, y: 0, z: v.z });
  });
  // whoever else is on the floor dances on the other side of it
  c.danceMind = (g, h, i, go) => { const v = V(g), a = Math.atan2(v.x - o.at.x, v.z - o.at.z) + TAU * (i + 1) / 4, r = Math.max(1.6, dist(v, o.at)); go(o.at.x + Math.sin(a) * r, o.at.z + Math.cos(a) * r, .3, .7); };
}

// people with something to say, and something else for each of the four. talk: { who: { michael: [n], anyone: [n] } }, the numbers are lines of one scene
export function company(c, scene, places, talk, o = {}) {
  for (const [who, at] of Object.entries(places)) c.part('to-' + who, 'talk', at, { fy: undefined, y: at.y ?? 0, r: at.r || 2.2, text: 'Talk', off: o.off, did: (g, id) => {
    const s = g.s, v = s.vars.talked || (s.vars.talked = {}); if (s.queue.length || s.saying) return; const T = talk[who], mine = T[id], all = T.anyone, k = who + '/' + id, n = v[k] || 0; v[k] = n + 1; v.n = (v.n || 0) + 1;
    const l = mine && all ? (n % 2 ? all : mine) : mine || all; if (l) say(g, l.map((i) => c.lines(scene, i)[0])); g.ev('spoketo', { who, id, n }); } });
}

// two sides, six hits, and somebody very large who holds up an arm at the end of it
export function rematch(c, o) {
  c.match = (g) => g.s.vars.match || (g.s.vars.match = { on: 0, t: 0, kids: 0, grown: 0 });
  c.startMatch = (g) => { const m = c.match(g); if (m.on) return; Object.assign(m, { on: 1, t: 0, kids: 0, grown: 0, won: '' }); g.s.vars.snow = null; g.ev('matchon', {}); const S = o.sides; S.forEach((side, i) => side.forEach((id, j) => { const h = g.s.heroes[id]; if (g.isPlayer(id)) return; h.ai = {}; const a = (i ? 1 : -1) * 1.57 + (j - .5) * .7; h.x = o.at.x + Math.sin(a) * 5.5; h.z = o.at.z + Math.cos(a) * 5.5; h.y = o.at.y || 0; })); };
  c.scoreMatch = (g, who) => { const m = c.match(g); if (!m.on) return; const kids = o.sides[0].includes(who); m[kids ? 'kids' : 'grown']++; if (m[kids ? 'kids' : 'grown'] >= o.need) { m.on = 0; m.won = kids ? 'kids' : 'grown'; m.done = (m.done || 0) + 1; g.ev('matchwon', { side: m.won, x: o.at.x, y: 0, z: o.at.z }); } };
  c.step((g, dt) => { const m = g.s.vars.match; if (!m || !m.on) return; m.t += dt; for (const p of g.s.players) { const h = g.s.heroes[p.hero], d = dist(h, o.at); if (d > o.r + 5) { m.on = 0; g.ev('matchoff', {}); return; } } if (m.t > 75) { const kids = m.kids >= m.grown; m.on = 0; m.won = kids ? 'kids' : 'grown'; m.done = (m.done || 0) + 1; g.ev('matchwon', { side: m.won, x: o.at.x, y: 0, z: o.at.z }); } });
}

// what has been found so far, all chapters together
export const TOTAL = { berry: 100, stone: 18, friend: 9 };
export const foundOf = (g, kind) => Object.values(g.s.found || {}).filter((k) => k === kind).length;
export const every = (g, kind) => foundOf(g, kind) >= TOTAL[kind];
