export { blank } from './heroes.js';
// which button, and how long it is held, for each thing a bot may be asked to do
export const giftKeys = { dash: ['y', .07], spark: ['y', .07], frost: ['y', .07], slam: ['y', .07], windRun: ['y', .3], littleSun: ['y', 1.5], icePath: ['y', 1.5], lift: ['y', .3], throw: ['x', .06], use: ['rb', .07], strike: ['x', .06], jump: ['a', .3], iceBlock: ['rb', .07], upYouGo: ['rb', .07], comet: ['rb', .07], cloud: ['rb', .07], forge: ['rb', .07], skate: ['rb', .07], gale: ['rt', .07], greatFlame: ['rt', .07], greatFreeze: ['rt', .07], mightyPush: ['rt', .07] };
// Michael fetches a stone and puts it where it belongs, or throws it at something
export const carry = (id, to, toss = 0, via = null) => (g, h, inp, bot) => {
  if (h.id !== 'michael') { if (!g.s.heroes.michael.caught) inp.pick = 'michael'; return; } const b = g.s.blocks.find((q) => q.id === (typeof id === 'function' ? id(g) : id)); if (!b) return; const D = (p) => Math.hypot(p.x - h.x, p.z - h.z), yaw = (p) => Math.atan2(p.x - h.x, p.z - h.z);
  if (h.carry !== b.id) { if (h.y > b.y + b.h * .6 && D(b) < b.r + .6) return bot.go(g, h, h.x + (h.x - b.x) * 3 + .01, h.z + (h.z - b.z) * 3, inp, .1); if (h.carry) return bot.hit('rb', .07); if (D(b) > 1.7) return bot.go(g, h, b.x, b.z, inp, .3); return bot.hit('y', .32, yaw(b)); }
  const v = via && via(g, h); if (v) return bot.go(g, h, v.x, v.z, inp, .05); const t = typeof to === 'function' ? to(g, h) : to; if (toss) { if (D(t) > toss) return bot.go(g, h, t.x, t.z, inp, .3); const e = Math.abs(((yaw(t) - h.face + 9.42477) % 6.28318) - 3.14159); if (e > .1) { inp.mx = Math.sin(yaw(t)) * .2; inp.mz = Math.cos(yaw(t)) * .2; return; } return bot.hit('x', .06); }
  if (D(t) > 1.35) return bot.go(g, h, t.x, t.z, inp, .3); bot.hit('rb', .07, yaw(t));
};
