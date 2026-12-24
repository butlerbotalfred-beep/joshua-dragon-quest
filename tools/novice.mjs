// Somebody who has never played: walks onward, or to the thing the light stands on, and presses only a button that is on the screen now.
//   npm run novice -- 0 1.1      where they get stuck is where the game has not explained itself
// It cannot see a puzzle's idea, only its buttons, so a chapter it does not finish is something to look at and not proof of a fault.
import { Game } from '../src/sim/sim.js'; import { load } from '../src/chapters/index.js'; import { First } from '../src/ui/first.js'; import { blank } from '../src/sim/botkeys.js'; import { dist, yawTo } from '../src/core/math.js'; import { maker } from '../src/core/rng.js';
export async function novice(id, { diff = 'medium', seed = 1, taught = {}, limit = 1800, know = null } = {}) {
  const g = new Game(await load(id), { diff, seed, lessons: know || {} }), F = new First(taught), r = maker(seed * 31 + 5); let beat = -1, last = 0, press = null, wander = 0, dir = 0, was = [0, 0], still = 0, next = 0; const seen = {};
  while (!g.s.over && g.s.t < limit) {
    const s = g.s, inp = blank(), h = s.heroes[s.players[0].hero], b = g.def.beats[s.beat.i], locked = s.scene && s.scene.lock, hand = s.scene && s.scene.hand; if (s.beat.i !== beat) { beat = s.beat.i; last = s.t; } if (s.t - last > 300) break;
    const t = locked ? (hand && hand.text ? { act: hand.act, text: hand.text } : null) : F.show(g, 1 / 60, null), p = locked ? null : g.prompt(h);
    if (t) seen[(t.hero && t.hero !== h.id ? 'change' : t.act) + ':' + (t.text || t.hero)] = (seen[(t.hero && t.hero !== h.id ? 'change' : t.act) + ':' + (t.text || t.hero)] || 0) + 1;
    if (locked) { if (s.scene.pend && s.scene.pend.t > 1.5) { inp.choose = 1; inp.next = s.scene.pend.t > 2.5 ? 1 : 0; } if (t) { inp[t.act] = 1; inp.mx = Math.sin(s.t * 2); inp.mz = Math.cos(s.t * 2); } }
    else {
      const q = b && b.steps && s.beat.st === 'on' ? b.steps.find((x) => !x.done(g)) : null, foe = g.fighting() ? s.foes.filter((f) => !f.gone && !f.hidden).sort((a, c) => dist(a, h) - dist(c, h))[0] : null, at = foe || (q && (typeof q.at === 'function' ? q.at(g) : q.at)) || (b && b.at && b.k === 'gate' && b.at) || g.world.at(Math.min(g.world.length, Math.max(s.prog, 0) + 5));
      // the light on the ground says where to stand, and the thing itself where to look
      const from = q && !foe && s.t % 24 < 12 && (typeof q.from === 'function' ? q.from(g) : q.from), stand = from && dist(h, from) > .6 ? from : null, to = stand || at, d = dist(h, to), a = yawTo(h.x, h.z, to.x, to.z), near = stand ? .5 : from ? 99 : foe ? 1.5 : q && q.act !== 'go' ? 1.7 + 1.6 * ((s.t / 9 | 0) % 3) : .5; if (d > near) { inp.mx = Math.sin(a); inp.mz = Math.cos(a); } else { inp.mx = Math.sin(a) * .15; inp.mz = Math.cos(a) * .15; }
      if (Math.hypot(h.x - was[0], h.z - was[1]) > .8) { was = [h.x, h.z]; still = 0; } else if (d > near) still += 1 / 60; if (still > 2.5) { wander = .5 + r(); dir = a + (r() < .5 ? -1 : 1) * (.7 + r() * 1.4); still = 0; } if (wander > 0) { wander -= 1 / 60; inp.mx = Math.sin(dir); inp.mz = Math.cos(dir); }
      if (press) { press.t -= 1 / 60; if (press.t > 0) inp[press.k] = 1; else if (press.t < -.25) press = null; }
      else if (s.t > next) { next = s.t + .25; if (t && t.hero && t.hero !== h.id && !g.isPlayer(t.hero)) inp.pick = t.hero; else if (t && t.act === 'x' && d < 2.6 || t && 'ayb'.includes(t.act) && t.act && (t.act !== 'y' || !stand && d < 7) || t && ['rt', 'lt', 'rb'].includes(t.act)) press = { k: t.act, t: t.hold ? 1.55 : .08 }; else if (p) press = { k: 'rb', t: .08 }; else if (foe && F.has('strike', 1) && d < 2.4) press = { k: 'x', t: .08 }; else if (still > 1.2 && F.has('jump', 1)) press = { k: 'a', t: .08 }; }
    }
    g.step([inp]); g.take();
  }
  const s = g.s, h = g.leader(); return { id, done: !!s.over, minutes: +(s.t / 60).toFixed(1), stuck: s.over ? '' : `beat ${s.beat.i} ${g.def.beats[s.beat.i].k} step ${s.beat.n || 0}, ${h.id} at d ${s.prog.toFixed(0)}`, seen, taught };
}
if (process.argv[1] && import.meta.filename === (await import('node:path')).resolve(process.argv[1])) { const taught = {}; let bad = 0; for (const id of process.argv.slice(2)) { const r = await novice(id, { taught }); if (!r.done) bad++; console.log(r.done ? 'ok    ' : 'STUCK ', id, r.minutes + ' min', r.stuck, Object.entries(r.seen).map(([k, n]) => `${k} ${(n / 60).toFixed(0)}s`).join(', ')); } process.exitCode = bad ? 1 : 0; }
