// What the last place needs: a household that only notices people who do not belong, and the one who lives under all of it.
import { clamp } from '../core/math.js';
import { setPart } from './parts.js';
import { pressed, by } from './frostpeak.js';
export { pressed, by, off, look, IDS } from './frostpeak.js';
export { setPart };
export const V = (g) => g.s.vars;
export const near = (g, p, r) => g.s.players.some((q) => { const h = g.s.heroes[q.hero]; return Math.hypot(h.x - p.x, h.z - p.z) < r && Math.abs(h.y - (p.y || 0)) < 2.5; });
const easeTo = (a, b, k) => a + (b - a) * k;

// people who keep house. Each walks between two places (a and b) or stands in one. They look at whoever is near, and what they mind
// is running, jumping, gifts, and empty hands. o.folk: [{ x, z, yaw?, to?: [x, z], s?: seconds one way, do }], o.on(g) whether any of it counts,
// o.rooms: where the family is put back to, o.hands(g) whether something ought to be carried here
export function household(c, o) {
  c.folk = o.folk; o.folk.forEach((q, i) => c.part('folk' + i, 'prop', { x: q.x, z: q.z, y: q.y || 0, fy: q.y || 0, yaw: q.yaw || 0 }, { st: q.do || 'stand', r: 0, see: 'servant', n: i, ...(q.part || {}) }));
  const at = (g, i) => { const q = o.folk[i], p = g.s.parts['folk' + i]; return { x: q.x + p.ox, z: q.z + p.oz, y: q.y || 0 }; };
  c.folkAt = at;
  c.step((g, dt) => {
    const s = g.s, v = s.vars; const F = v.folk = v.folk || o.folk.map((q) => ({ ear: 0, yaw: q.yaw || 0, once: 0 }));
    o.folk.forEach((q, i) => { const p = s.parts['folk' + i], f = F[i]; if (q.to && !(f.stop > 0)) { const n = q.s || 9, u = (s.t / n + (q.at || 0)) % 2, k = u < 1 ? u : 2 - u, e = clamp((k - .08) / .84, 0, 1); p.ox = (q.to[0] - q.x) * e; p.oz = (q.to[1] - q.z) * e; f.yaw = Math.atan2(q.to[0] - q.x, q.to[1] - q.z) + (u < 1 ? 0 : Math.PI); f.go = e > 0 && e < 1 ? 1 : 0; } if (f.stop > 0) { f.stop -= dt; f.go = 0; } });
    if (!o.on(g)) return; let top = 0;
    o.folk.forEach((q, i) => { if (q.blind) return; const p = at(g, i), f = F[i]; let bad = 0;
      for (const pl of s.players) { const h = s.heroes[pl.hero], d = Math.hypot(h.x - p.x, h.z - p.z); if (d > (q.sees || 6.5) || Math.abs(h.y - p.y) > 2.5) continue; const run = Math.hypot(h.vx, h.vz), slow = s.hold.on ? 4.4 : 3.1; const why = !h.on ? 'jump' : h.act && !h.act.free ? 'act' : run > slow ? 'run' : o.hands(g, h) && !v.tray ? 'hands' : ''; if (why) { bad = Math.max(bad, d < 3 ? 1.5 : 1); f.why = why; } }
      const was = f.ear; f.ear = clamp(f.ear + (bad ? bad * dt / by(g, { easy: 1.5, medium: .9, hard: .6 }) : -dt * .55), 0, 1); if (f.ear > .15) { const l = g.leader(); f.look = Math.atan2(l.x - p.x, l.z - p.z); f.stop = .5; } if (was < .35 && f.ear >= .35) g.ev('folklook', { n: i, x: p.x, y: p.y + 1.6, z: p.z, why: f.why }); top = Math.max(top, f.ear);
      if (f.ear >= 1) { if (s.diff === 'easy' && !f.once) { f.once = 1; f.ear = 0; g.ev('folkcough', { n: i, x: p.x, y: p.y + 1.6, z: p.z }); return; } caught(g, i, p); } });
    v.ears = easeTo(v.ears || 0, top, Math.min(1, dt * 8));
  });
  // nobody is angry. They are taken by the elbow, and shown to the last door they came in by
  const caught = (g, i, p) => { const s = g.s, v = s.vars; g.ev('folkshow', { n: i, x: p.x, y: p.y + 1.6, z: p.z }); for (const f of v.folk) f.ear = 0; v.shown = (v.shown || 0) + 1; const z = [...o.rooms].reverse().find((r) => r < g.leader().z - 1) ?? o.rooms[0]; g.place(0, p.y, z, 0); for (const h of g.heroes) h.still = .8; };
}
// somebody bows, and wants it back: as many times as he did it
export function bowing(c, o) {
  c.step((g, dt) => { const s = g.s, v = s.vars; if (!o.on(g)) return; const B = v.bow = v.bow || { k: 'wait', t: 0, n: 0, of: by(g, o.times) }; B.t += dt; const mine = near(g, o.at, 4.2);
    if (B.k === 'wait') { if (mine && B.t > .6) { B.k = 'his'; B.t = 0; B.n = 0; g.ev('bows', { who: 'him', x: o.at.x, y: 1.4, z: o.at.z, n: 0 }); } return; }
    if (B.k === 'his') { const n = Math.floor(B.t / 1.25); if (n > B.n && n < B.of) { B.n = n; g.ev('bows', { who: 'him', x: o.at.x, y: 1.4, z: o.at.z, n }); } if (B.t > B.of * 1.25 + .2) { B.k = 'yours'; B.t = 0; B.n = 0; s.teach = { hero: g.leader().id, act: 'y', text: B.of > 1 ? `Bow, ${B.of} times` : 'Bow back' }; g.ev('bowwait', { of: B.of }); } return; }
    if (B.k === 'yours') { for (const p of s.players) { const h = s.heroes[p.hero]; if (pressed(h, 'y') && !(B.gap > 0) && Math.hypot(h.x - o.at.x, h.z - o.at.z) < 5) { B.n++; B.gap = .45; B.t = 0; h.still = .4; g.ev('bows', { who: h.id, x: h.x, y: h.y + 1, z: h.z, n: B.n }); } } if (B.gap > 0) B.gap -= dt; if (B.n && B.t > 1) { s.teach = null; if (B.n === B.of) { B.k = 'done'; o.done(g); } else { B.k = 'wait'; B.t = -.8; g.ev('bowwrong', {}); } } else if (B.t > 9 || !mine && B.t > 3) { s.teach = null; B.k = 'wait'; B.t = 0; } } });
  return (g, h, inp, bot) => { const B = V(g).bow; if (Math.hypot(h.x - o.at.x, h.z - o.at.z) > 3.2) { bot.go(g, h, o.at.x, o.at.z, inp, .3); inp.mx *= .45; inp.mz *= .45; return; } if (B && B.k === 'yours' && B.n < B.of && !(B.gap > 0) && !bot.press && bot.t > (bot.next || 0)) { bot.next = bot.t + .6; bot.hit('y', .07); } };
}

// a table where everybody sits down together and stands up together, on a small bell. o.chairs: ids of levers people can sit on
export function table(c, o) {
  const T = (g) => (V(g).table = V(g).table || { k: 'up', t: 0, good: 0, judged: 1, seat: {} }), near_ = (g) => o.chairs.some((id) => near(g, c.parts[id], 2.6));
  for (const id of o.chairs) Object.assign(c.parts[id], { on: { off: { use: 'on' }, on: { use: 'off' } }, did: (g, who) => { const q = T(g); if (g.s.parts[id].st === 'off' && q.seat[id] && q.seat[id] !== who) { setPart(g, id, 'on'); return; } /* nobody is turned out of a chair by somebody else */ if (g.s.parts[id].st === 'on') { for (const o2 of o.chairs) if (o2 !== id && q.seat[o2] === who) { delete q.seat[o2]; setPart(g, o2, 'off'); } q.seat[id] = who; } else delete q.seat[id]; g.ev('chair', { id, on: g.s.parts[id].st === 'on' ? 1 : 0, who }); } });
  c.sat = (g, who) => { const q = V(g).table; return !!q && Object.values(q.seat).includes(who); };
  c.step((g, dt) => { const s = g.s; if (!o.on(g)) return; const q = T(g), need = by(g, { easy: 3, medium: 4, hard: 5 }), grace = by(g, { easy: 2.6, medium: 2, hard: 1.5 }); q.t += dt;
    for (const id in q.seat) { const h = s.heroes[q.seat[id]], p = c.parts[id]; if (Math.hypot(h.sx || 0, h.sz || 0) > .8 && h.held.rb < .02 && s.parts[id].t > .6) { delete q.seat[id]; setPart(g, id, 'off'); g.ev('chair', { id, on: 0, who: h.id }); continue; } h.x = p.x; h.z = p.z; h.vx = h.vz = 0; h.face = p.yaw; }
    if (q.t > (q.k === 'up' ? grace + 1.3 : grace + 2.4)) { q.k = q.k === 'up' ? 'down' : 'up'; q.t = 0; q.judged = 0; g.ev(q.k === 'up' ? 'tablerise' : 'tablesit', { x: o.at.x, y: 1, z: o.at.z }); }
    if (!q.judged && q.t > grace) { q.judged = 1; if (!near_(g)) { q.good = 0; return; } const seated = Object.keys(q.seat).length > 0; if (seated === (q.k === 'down')) { q.good++; g.ev('tablegood', { n: q.good, of: need }); if (q.good >= need && q.k === 'up') { V(g).dined = 1; s.teach = null; o.done(g); } } else if (q.good || q.k === 'down') { q.good = 0; g.ev('tablelook', { x: o.at.x, y: 1.4, z: o.at.z }); } } });
  return (g, h, inp, bot) => { if (bot.p >= o.chairs.length) return; const q = T(g), id = o.chairs[bot.p % o.chairs.length], p = c.parts[id], on = q.seat[id]; if (!on && Math.hypot(h.x - p.x, h.z - p.z) > .9) { bot.go(g, h, p.x, p.z, inp, .3); inp.mx *= .45; inp.mz *= .45; return; } if (!!on !== (q.k === 'down') && q.t > .5 + bot.o.wait * .1 && !bot.press && bot.t > (bot.next || 0)) { bot.next = bot.t + .7; bot.hit('rb', .07); } };
}
