// A chapter is a row of beats: walk, talk, gate, puzzle, fight, set piece, scene. This walks through them in order.
import { T, dv, HEROES } from './tune.js';
import { dist, yawTo, clamp } from '../core/math.js';
import { sceneOf, lineText } from './chapter.js';
import { makeFoe } from './foes.js';
import { groundAt } from './world.js';
import { setPart } from './parts.js';
import { shatter } from './combat.js';
export const secondsOf = (g, id) => { const d = g.durations && g.durations[id]; if (d) return d + .25; const l = lineText(id); return l && l.text ? Math.max(1.3, .55 + l.text.split(/\s+/).length * .34) : 1; };

export function stepBeats(g, dt) {
  const s = g.s, B = g.def.beats; if (s.over) return; const l = g.leader(), pr = g.world.progress(l.x, l.z, s.prog, l.y); s.prog = pr.d; s.off = pr.off; if (pr.d > s.far) s.far = pr.d; if (l.on && notPast(g, pr.d)) return;
  const b = B[s.beat.i], t = s.beat; t.t += dt;
  if (t.st === 'before') { if (s.prog >= b.d - (b.trig ?? TRIG[b.k] ?? 4) && (!b.ready || b.ready(g)) && !(b.k === 'scene' && speaking(s, t, dt, 4.9))) begin(g, b); }
  else { const R = RUN[b.k]; if (b.step) b.step(g, t, dt); if (R && R(g, b, t, dt) && !(s.beat.i === B.length - 1 && speaking(s, t, dt, 8))) finish(g, b); }
  for (const y of g.def.says) if (!s.said.includes(y.l[0]) && s.prog >= y.d) { s.said.push(y.l[0]); say(g, y.l); }
  talkStep(g, dt);
}
// a scene, and the end of a chapter, wait a moment for somebody who is in the middle of a sentence
function speaking(s, t, dt, most) { if (s.scene || s.fight || !s.saying && !(most > 5 && s.queue.length)) return false; t.polite = (t.polite || 0) + dt; return t.polite < most; }
// a closed way is closed: whoever finds a way over the hill beside it is brought back, so that nothing can be left undone behind them
function notPast(g, d) { const s = g.s; for (const q of g.def.shuts) if (d > q.d + 1.6 && q.only !== s.players[0].hero && q.shut.includes(s.parts[q.id].st)) { const p = g.world.at(q.d - 4.5), y = groundAt(g.world, s, p.x, p.z, p.y + 2.5).y; g.place(p.x, y, p.z, p.yaw); g.ev('turned', { id: q.id }); return true; } return false; }
const TRIG = { walk: 0, climb: 0, talk: 1, scene: 3, gate: 9, puzzle: 9, fight: 2, set: 2, explore: 4, boss: 3, ride: 2, rest: 3 };
function begin(g, b) { const s = g.s; s.beat = { i: b.i, st: 'on', t: 0 }; s.fired.push(b.i); g.ev('beat', { i: b.i, k: b.k }); if (b.goal !== undefined && b.goal !== s.goal) { s.goal = b.goal; g.ev('goal', { n: b.goal }); } s.hint = { n: 0, t: 0 }; if (b.learn) for (const k of b.learn) g.learn(k); if (b.say) say(g, b.say); if (START[b.k]) START[b.k](g, b); if (b.start) b.start(g, s.beat); }
function finish(g, b) { const s = g.s; if (b.k === 'boss') { s.boss = null; s.foes = s.foes.filter((f) => f.gone); s.stats['boss' + b.i] = { t: Math.round(s.beat.t * 10) / 10 }; for (const h of g.heroes) { h.caught = h.taken = 0; h.vigor = Math.max(h.vigor, T.heroes[h.id].vigor * .6); } g.ev('bossDone', { i: b.i }); } if (b.end) b.end(g, s.beat); if (b.after) say(g, b.after); g.ev('beatdone', { i: b.i, k: b.k, t: s.beat.t }); s.times[b.i] = Math.round(s.beat.t * 10) / 10; if (b.k === 'puzzle' || b.k === 'gate') g.ev('solved', { i: b.i }); const n = b.i + 1; if (n >= g.def.beats.length) { s.over = 1; if (g.def.id[0] === 's') s.story.sides = [...new Set([...(s.story.sides || []), g.def.id])]; g.ev('chapterEnd', {}); return; } s.beat = { i: n, st: 'before', t: 0 }; if (g.def.checkpoints.includes(n)) checkpoint(g, n); const nx = g.def.beats[n]; if (nx.goal !== undefined && nx.goal !== s.goal) { s.goal = nx.goal; g.ev('goal', { n: nx.goal }); } }
export function checkpoint(g, n) { const s = g.s, l = g.leader(); s.cp = { n, x: l.safe.x, y: l.safe.y, z: l.safe.z, yaw: l.face }; for (const h of g.heroes) h.vigor = Math.min(T.heroes[h.id].vigor, h.vigor + T.heroes[h.id].vigor * .5); g.ev('checkpoint', { n }); }

const START = {
  scene: (g, b) => playScene(g, b), rest: (g, b) => { if (!b.sits) playScene(g, b); },
  talk: (g, b) => { const c = sceneOf(b.id); if (c) say(g, c.lines.filter((l) => l.text).map((l) => l.id)); },
  fight: (g, b) => startFight(g, b),
};
const RUN = {
  walk: (g, b) => g.s.prog >= b.to, climb: (g, b) => g.s.prog >= b.to, talk: (g, b) => !b.lookout || !g.s.queue.length && !g.s.saying,
  explore: (g, b, t, dt) => t.t > 1 && (b.done ? b.done(g, t) : g.s.prog >= (b.to ?? b.d + 10)),
  gate: (g, b, t, dt) => { hints(g, b, dt); if (wentRound(g, b, t, dt)) { setPart(g, b.part, (b.open || OPEN)[0]); return true; } return b.done ? b.done(g, t) : (b.open || OPEN).includes(g.s.parts[b.part].st); },
  puzzle: (g, b, t, dt) => { hints(g, b, dt); const n = b.steps.filter((q) => q.done(g)).length; if (n > (t.n || 0)) { t.n = n; g.s.hint = { n: 0, t: 0 }; g.ev('step', { i: b.i, n, of: b.steps.length }); } if (b.past && g.leader().on && g.s.prog >= b.past || wentRound(g, b, t, dt)) { for (const q of b.steps) if (!q.done(g) && q.skip) q.skip(g); return true; } return (b.solved ? b.solved(g, t) : n === b.steps.length); },   // past: whoever got to the other side in a way of their own has solved it
  scene: (g) => !g.s.scene, rest: (g, b, t) => (b.sits ? b.done(g, t) : !g.s.scene),   // a rest with b.sits has no order: people sit about, and the player goes and sits by whom they like
 
  set: (g, b, t) => b.done ? b.done(g, t) : t.t >= (b.s || 5),
  fight: (g, b, t, dt) => stepFight(g, b, dt), boss: (g, b, t, dt) => { if (b.steps) { hints(g, b, dt, true); const n = b.steps.filter((q) => q.done(g)).length; if (b.helps && n < b.steps.length && t.sent !== n && g.s.beat.t > 3) { t.sent = n; sendHelp(g, b, b.helps[n]); } if (n > (t.n || 0)) { t.n = n; g.s.hint = { n: 0, t: 0 }; g.ev('knot', { n, of: b.steps.length }); } if (g.s.boss) g.s.boss.left = 1 - n / b.steps.length; } return b.done ? b.done(g, t) : t.n === b.steps.length; }, ride: (g, b, t) => b.done(g, t),
};
// somebody has gone on without solving it: first they are told, and far past the place where the story goes on nobody is sent back for a riddle
const ROUND = { told: 14, past: 55 };
const wentRound = (g, b, t, dt) => {
  if (b.past || b.past === 0) return false; if (b.round === undefined) { const q = g.def.beats.find((o) => o.i > b.i && o.d > b.d + 6); b.round = q ? q.d : 1e9; }
  const l = g.leader(), off = !l.caught && !g.fighting() && !g.s.scene && Math.abs(g.world.at(g.s.prog).y - l.y) < 3 ? g.s.prog - b.round : -1; if (off > ROUND.told && !t.told) { t.told = 1; g.ev('leftbehind', { i: b.i }); } if (off < 0) t.told = 0;
  t.round = off > ROUND.past ? (t.round || 0) + (l.on || l.y > l.safe.y - 2 ? dt : 0) : 0; if (t.round < 1.5) return false; g.ev('wentround', { i: b.i }); return true;
};
const OPEN = ['open', 'frozen', 'fallen', 'down', 'lit', 'on', 'done', 'roped'];
// a gate in the road has no words of its own: what to notice about this sort of thing, and who might help
const GATE = {
  spark: ['Dry thorns. They would not like a flame.', 'Daniel carries one with him.'], slam: ['That stone is cracked right through already.', 'It wants somebody heavy. Ask Michael.'],
  dash: ['It will not carry anybody who takes their time.', 'Joshua could be across before it notices.'], crawl: ['There is a gap down there, close to the ground.', 'Somebody small would fit. Daniel, perhaps.'],
  frost: ['There is something behind that water.', 'If it stood still for a moment. Vanessa knows how.'], greatFlame: ['The ice is thick, but it is only ice.', 'Daniel and Ember together might be warm enough.'],
};
export function hints(g, b, dt, even) { const s = g.s, H = s.hint, at = dv(s, 'hintSeconds'); if (g.fighting() && !even || s.scene) return; H.t += dt; if (H.n < 4 && at[H.n] && H.t > at[H.n]) { H.n++; const txt = (b.hints || GATE[b.k === 'gate' && (b.needs || [])[0]] || [])[H.n - 2]; g.ev('hint', { n: H.n, i: b.i, text: H.n === 2 || H.n === 3 ? txt || '' : '', at: b.steps ? stepAt(g, b) : b.part ? g.def.parts[b.part] : null }); s.count.hints++; if (H.n === 4) s.showing = 1; } }
export const stepAt = (g, b) => { const q = b.steps.find((x) => !x.done(g)); return q ? q.at : null; };

// some lines answer what the family wrote in the letter: "if Joshua A". Without a letter it was the first of each pair
const chosen = (g, l) => { const m = /^if (\w+) ([AB])$/.exec(l.choice || ''); if (!m) return true; const who = m[1].toUpperCase(), L = (g.s.story.letter || []).map(lineText).find((q) => q && q.who === who); return (L ? L.choice : 'A') === m[2]; };
// a scene may have more in it for whoever found everything: b.insert gives pairs of [after which line, scene to put there]
function withMore(g, b, L) { for (const [after, id] of b.insert ? b.insert(g) : []) L.splice(L.findIndex((l) => l.id === after) + 1, 0, ...sceneOf(id).lines.filter((l) => l.text)); return L; }
// ---- scenes: lines one after another; skipping leaves the world as if it had been watched
// b.rests: seconds in which something happens and nobody speaks, after a line { 'its id': 7 }
export function playScene(g, b) { const c = sceneOf(b.id), L = withMore(g, b, (c ? c.lines : []).filter((l) => l.text && chosen(g, l))), lead = b.lead ?? LEAD[b.id] ?? 1.2; g.s.queue = []; g.s.saying = null; const secs = L.map((l) => secondsOf(g, l.id)), sum = secs.reduce((a, q) => a + q, 0), rest = L.map((l) => (b.rests || {})[l.id] || 0), idle = rest.reduce((a, q) => a + q, 0), len = Math.max(b.s || 0, sum + idle + lead + 1), pause = L.length ? (len - lead - 1 - sum - idle) / L.length : 0; if (b.choices) return askScene(g, b, c, lead); g.s.scene = { id: b.id, t: 0, n: -1, lock: b.lock !== false, len, at: [], lines: L.map((l) => l.id) }; if (b.film || HANDS[b.id]) { if (b.film) g.s.scene.film = b.film; if (HANDS[b.id]) g.s.scene.hands = HANDS[b.id].map((q) => ({ ...q })); } if (g.s.scene.lock) stage(g, b); let t = lead; for (let i = 0; i < L.length; i++) { g.s.scene.at.push(t); t += secs[i] + Math.min(pause, 6) + rest[i]; } g.ev('scene', { id: b.id, len }); }
// a scene in which the player picks who says what: b.choices are sets of two or more line numbers. What was picked is kept in state.story[b.keeps]
// With b.askLast everything else is said first, and the question is the end of it. b.asks is the question, b.faces whose idea each answer was
function askScene(g, b, c, lead) { const s = g.s, id = (n) => c.lines[n - 1].id, used = b.choices.flat(); s.story[b.keeps] = []; s.scene = { id: b.id, t: 0, n: -1, lock: true, len: 999, at: [], lines: [], ask: b.choices.map((q) => q.map(id)), last: b.askLast ? 1 : 0, faces: b.faces, head: b.asks, rest: c.lines.filter((l, i) => l.text && !used.includes(i + 1)).map((l) => l.id), keeps: b.keeps, pend: null, due: lead }; stage(g, b); g.ev('scene', { id: b.id, len: 60 }); }
function stepAsk(g, c, dt, skip, next, choose) {
  const s = g.s, put = (id) => { c.at.push(c.t + .35); c.lines.push(id); c.due = c.t + .35 + secondsOf(g, id) + .5; }; if (skip) { if (c.pend) { s.story[c.keeps].push(c.pend.opts[c.pend.sel]); } for (const q of c.ask) s.story[c.keeps].push(q[0]); c.ask = []; c.pend = null; return; }
  if (c.pend) { const p = c.pend; p.t += dt; if (choose && choose !== p.was) { const n = p.opts.length; p.sel = choose >= 10 ? Math.min(n - 1, choose - 10) : n > 2 ? (p.sel + Math.sign(choose) + n) % n : choose > 0 ? 1 : 0; g.ev('letterturn', { sel: p.sel }); } p.was = choose || 0; if (next && p.t > .5 || p.t > 20) { const id = p.opts[p.sel]; s.story[c.keeps].push(id); c.pend = null; g.ev('letterpick', { id }); put(id); } return; }
  if (c.t < c.due) return; if (c.last && c.rest.length) { put(c.rest.shift()); return; } if (c.ask.length) { c.pend = { opts: c.ask.shift(), sel: 0, t: 0, i: s.story[c.keeps].length, faces: c.faces, head: c.head }; g.ev('letterask', { opts: c.pend.opts }); return; } if (c.rest.length) { put(c.rest.shift()); return; } c.len = 0;
}
// where everybody stands in a scene: a loose half circle, children in front, turned to what it is about. Told as [to the side, forward]
const ARC = { joshua: [-.6, -1.9], daniel: [.62, -1.7], vanessa: [-1.55, -2.5], michael: [1.5, -2.75] };
// b.stage.then: { 'line id': { marks, to } }, new places to walk to once that line begins
function walkOn(g, c) { const S = (g.def.beats[g.s.beat.i] || {}).stage, q = S && S.then && S.then[c.lines[c.n]]; if (!q || !c.spot) return; const [X, , Z, yaw] = c.spot, C = Math.cos(yaw), Q = Math.sin(yaw), P = ([a, f]) => [X + a * C + f * Q, Z - a * Q + f * C], T = P(q.to || [0, 0]); for (const id in q.marks) { const [x, z] = P(q.marks[id]); c.marks[id] = [x, z, Math.atan2(T[0] - x, T[1] - z)]; } c.moved = c.t; }
function stage(g, b) {
  const s = g.s, w = g.world, S = b.stage || {}, at = S.at || w.at(b.d + (S.ahead ?? 3.2), S.side || 0), yaw = (S.at ? at.yaw || 0 : at.yaw) + (S.turn || 0), c = Math.cos(yaw), q = Math.sin(yaw), y0 = groundAt(w, s, at.x, at.z, (at.y ?? 0) + 2.5).y, m = {}; if (S.stay) { s.scene.spot = [at.x, y0, at.z, yaw]; return; }
  const T = S.to ? { x: at.x + S.to[0] * c + S.to[1] * q, z: at.z - S.to[0] * q + S.to[1] * c } : at; // what they all look at, if it is not each other
  for (const h of g.heroes) { if (h.caught) continue; const [a, f] = (S.marks || ARC)[h.id] || ARC[h.id]; let x = 0, z = 0, y = 0; for (const k of [1, .75, .5]) { x = at.x + (a * c + f * q) * k; z = at.z + (-a * q + f * c) * k; y = groundAt(w, s, x, z, y0 + 1.2).y; if (Math.abs(y - y0) < 1.1 && !g.blocked({ x, y: y + .05, z, r: h.r, h: 1 })) break; } m[h.id] = [x, z, Math.atan2(T.x - x, T.z - z)]; h.act = null; h.run = 0; const d = Math.hypot(h.x - x, h.z - z); if (d > 4 || Math.abs(h.y - y) > 1.5) { h.x = x - q * 1.6; h.z = z - c * 1.6; h.y = groundAt(w, s, h.x, h.z, y + 1.2).y; if (Math.abs(h.y - y) > 1.2) { h.x = x; h.z = z; h.y = y; } h.vx = h.vz = h.vy = 0; h.face = yaw; g.ev('placed', { id: h.id }); } }
  s.scene.spot = [at.x, y0, at.z, yaw]; s.scene.marks = m;
}
// what the player's hand has to do before the next line comes. Nobody can do it wrong, and after a while it does itself
export const HANDS = { i1: [{ k: 'pour', line: 5, s: 2.4, wait: 5, text: 'Pour the tea' }], i2: [{ k: 'turn', line: 0, s: 1, wait: 8, text: 'Turn her head. Listen.' }, { k: 'try', line: 8, wait: 2.6 }], i3: [{ k: 'nod', line: 2, s: 1, wait: 6, text: 'Nod. Gently.' }], i4: [{ k: 'page', line: 0, s: 1, wait: 7, text: 'Turn the page', act: 'a' }, { k: 'page', line: 3, s: 1, wait: 7, text: 'The last page', act: 'a' }, { k: 'set', line: 6, wait: 4.6 }],
  // after the last word: a door, and it is heavy
  i5: [{ k: 'door', line: -1, s: 7, wait: 16, text: 'Close the door' }],
  // thread round two wings, wound for thirty years: the stick goes round and round, the way it was put on
  '6.7a': [[0, 1.5], [5, 2], [9, 2], [14, 2.5]].map(([line, turns]) => ({ k: 'wind', line, turns, wait: 9, text: line ? 'Go on unwinding' : 'Unwind it, slowly' })) };
const LEAD = { i1: 4, i2: 3.6, i3: 6, i4: 4, i5: 4.5 };      // time to see where we are before anybody speaks
export const CHIRP = .95;      // where the chirp in i2 comes from, as she sits
function stepHand(g, c, dt, next, choose, push, angle) {
  const q = c.hands && c.hands[0]; if (!q || c.t < (q.line < 0 ? c.at[c.at.length - 1] + secondsOf(g, c.lines[c.at.length - 1]) + 5 : c.at[q.line] ?? 1e9) - .1) return false; let h = c.hand; if (!h) { h = c.hand = { k: q.k, i: c.hands.length, t: 0, v: 0, x: 0, push: 0, yaw: -.5, wait: q.wait, text: q.text, act: q.act || 'move' }; g.ev('handon', { k: q.k, i: h.i }); }
  h.t += dt; h.x = choose; h.push = push; const self = h.t > q.wait; if (q.k === 'page') h.v = next && h.t > .4 || self ? 1 : 0; else if (q.k === 'turn') { h.yaw = Math.max(-1.25, Math.min(1.25, h.yaw + (choose || (self ? Math.sign(CHIRP - h.yaw) : 0)) * dt * .62)); h.v = Math.abs(h.yaw - CHIRP) < .14 ? h.v + dt / .7 : 0; } else if (q.k === 'wind') { let e = angle === null || h.a === undefined || h.a === null ? 0 : angle - h.a; while (e > Math.PI) e -= 6.2832; while (e < -Math.PI) e += 6.2832; h.a = angle; const go = self ? dt * 2.4 : Math.min(Math.abs(e), dt * 5.5); h.yaw += go; h.push = go > 0 ? 1 : 0; h.v += go / (6.2832 * q.turns); } else if (!q.s) h.v = self ? 1 : 0; else h.v += dt / q.s * (self ? 1 : Math.min(1, push));
  if (h.v < 1) return true; c.hands.shift(); c.hand = null; if (q.line < 0) c.closed = c.t; g.ev('handdone', { k: q.k, i: h.i }); return true;
}
export function stepScene(g, dt, skip, next, choose = 0, push = 0, angle = null) { const s = g.s, c = s.scene; if (!c) return; if (!skip && c.hands && stepHand(g, c, dt, next, choose, push, angle)) return; c.t += dt; if (c.ask) { stepAsk(g, c, dt, skip, next, choose); if (c.len > 900 && !skip) next = 0; } if (next && c.n >= 0 && c.n + 1 < c.lines.length && c.t < c.at[c.n + 1]) c.t = c.at[c.n + 1]; while (c.n + 1 < c.lines.length && c.t >= c.at[c.n + 1]) { c.n++; walkOn(g, c); g.ev('line', { id: c.lines[c.n], scene: c.id, len: secondsOf(g, c.lines[c.n]) }); s.heard.push(c.lines[c.n]); } const last = c.at.length ? c.at[c.at.length - 1] + secondsOf(g, c.lines[c.at.length - 1]) + .8 : c.len; if (skip) { g.ev('skipped', { id: c.id }); s.scene = null; } else if (!(c.ask && c.len > 900) && !(c.hands && c.hands.length && !skip) && c.t >= Math.max(last, c.closed ? c.closed + 5 : Math.min(c.len, last + 6))) { s.scene = null; g.ev('sceneEnd', { id: c.id }); } }
export function say(g, list) { for (const id of list) g.s.queue.push(id); if (g.s.queue.length > 24) g.s.queue.splice(0, g.s.queue.length - 24); }
function talkStep(g, dt) { const s = g.s; if (s.scene) return; if (s.saying) { s.saying.t += dt; if (s.saying.t < s.saying.len) return; s.saying = null; } if (!s.queue.length || g.fighting() && !(s.fight || s.boss).said) return; const id = s.queue.shift(); s.saying = { id, t: 0, len: secondsOf(g, id) }; s.heard.push(id); g.ev('line', { id, len: s.saying.len }); }

// the Binding looks after its knots: when one has come loose it sends somebody to stand before the next (b.helps, one list for each knot)
function sendHelp(g, b, list) {
  if (!list) return; const s = g.s, B = s.boss, l = g.leader(), k = { easy: .6, medium: 1, hard: 1.4 }[s.diff]; let i = 0;
  for (const [kind, n] of Object.entries(list)) for (let q = Math.round(n * k); q > 0; q--) for (let a = 0; a < 12; a++) {
    const u = g.rnd('f') * 6.283, r = 4.5 + 4 * g.rnd('f'), o = a < 8 && B && Math.abs(B.y - l.y) < 3 ? B : l, x = o.x + Math.sin(u) * r, z = o.z + Math.cos(u) * r, y = groundAt(g.world, s, x, z, l.y + 1).y;
    if (Math.abs(y - l.y) > 1.2 || dist({ x, z }, l) < 3 || g.blocked({ x, y: y + .4, z, r: .5, h: 1.4 })) continue; makeFoe(g, kind, { x, y, z, yaw: yawTo(x, z, l.x, l.z) }); i++; break; }
  if (i) g.ev('helpcomes', { n: i });
}
// ---- fights
// a number, or one number for each difficulty
const byDiff = (v, s) => (v && typeof v === 'object' ? v[s.diff] : v);
const BIG = ['giant', 'rider', 'twin', 'choir', 'bellman', 'weaver'];
export function startFight(g, b) {
  const s = g.s, at = b.at || g.world.at(b.d + (b.ahead ?? 7)), own = b.on && b.on[s.diff], foes = { ...(own || b.foes) }; if (!own && b.more && b.more[s.diff]) for (const [k, n] of Object.entries(b.more[s.diff])) foes[k] = (foes[k] || 0) + n;
  // small foes come in greater numbers on harder settings, large ones never do; a fight that has been measured has its own list for a setting (`on`)
  if (!b.exact && !own) for (const k in foes) if (!BIG.includes(k)) foes[k] = Math.max(foes[k], Math.round(foes[k] * dv(s, 'foeCount')));
  const list = []; const kinds = Object.keys(foes); let any = true; while (any) { any = false; for (const k of kinds) if (foes[k] > 0) { foes[k]--; list.push(k); any = true; } }
  s.fight = { id: b.id || String(b.i), t: 0, list, arena: { x: at.x, y: groundAt(g.world, s, at.x, at.z, at.y + 2).y, z: at.z, r: b.r || 9 }, dp: 0, dc: 0, combos: 0, caught: 0, tries: (s.fight && s.fight.tries) || 0, want: b.want || '', pit: b.pit || 0, called: 0, next: .4, calm: 0 }; s.stats[s.fight.id] = s.stats[s.fight.id] || { tries: 0 }; g.ev('fight', { id: s.fight.id });
}
export function stepFight(g, b, dt) {
  const s = g.s, F = s.fight; if (!F) return true; F.t += dt; F.next -= dt; const alive = s.foes.filter((f) => !f.gone && !f.hidden).length, max = byDiff(b.max, s) ?? { easy: 2, medium: 4, hard: 5 }[s.diff];
  if (F.list.length && alive < max && F.next <= 0) { const k = F.list.shift(), A = F.arena, l = g.leader(), a = b.from !== undefined ? b.from + (g.rnd('f') - .5) : yawTo(l.x, l.z, A.x, A.z) + (g.rnd('f') - .5) * 2.6, r = A.r * (.55 + .4 * g.rnd('f')), x = A.x + Math.sin(a) * r, z = A.z + Math.cos(a) * r; const q = b.place && b.place(g, F.n = (F.n || 0) + 1, k), X = q ? q.x : x, Z = q ? q.z : z; const f = makeFoe(g, k, { x: X, z: Z, y: groundAt(g.world, s, X, Z, A.y + 3).y, yaw: q ? yawTo(X, Z, l.x, l.z) : a + Math.PI }); if (q && q.put) Object.assign(f, q.put); F.next = byDiff(b.gap, s) ?? { easy: 2.2, medium: 1.3, hard: .8 }[s.diff]; }
  if (b.each) b.each(g, F, dt); for (const h of g.heroes) { const A = F.arena, e = dist(h, A), R = A.r + 4; if (e > R && !b.loose) { h.x = A.x + (h.x - A.x) / e * R; h.z = A.z + (h.z - A.z) / e * R; } }
  // knocked into the ditch beside the arena, with the fight going on above: after a breath they are up again
  if (!b.loose) for (const h of g.heroes) { const A = F.arena; h.below = h.on && !h.caught && h.y < A.y - 2.6 && !s.foes.some((f) => !f.gone && !f.hidden && Math.abs(f.y - h.y) < 2) ? (h.below || 0) + dt : 0; if (h.below > 1.4) { const x = A.x + (h.x - A.x) * .5, z = A.z + (h.z - A.z) * .5, y = groundAt(g.world, s, x, z, A.y + 1).y; if (Math.abs(y - A.y) < 1.5) { h.below = 0; Object.assign(h, { x, y: y + .05, z, vx: 0, vy: 0, vz: 0, invuln: 1, safe: { x, y, z } }); g.ev('caughtup', { id: h.id }); } } }
  // the last one, cracked and out of everybody's reach, does not hold for ever
  if (!F.list.length && alive === 1) { const f = s.foes.find((q) => !q.gone && !q.hidden); if (f && f.cracked && f.cracked.t > 12 && !f.own) shatter(g, f, f.cracked.by, false); }
  if (!F.list.length && !alive) { F.calm += dt; if (F.calm > .8) { const q = s.stats[F.id]; Object.assign(q, { t: Math.round(F.t * 10) / 10, dp: Math.round(F.dp), dc: Math.round(F.dc), combos: F.combos, caught: F.caught, tries: F.tries }); g.ev('fightWon', { id: F.id, ...q }); s.fight = null; s.kindness = 0; for (const h of g.heroes) if (h.caught) { h.caught = 0; h.vigor = T.heroes[h.id].vigor * .6; } return true; } }
  return false;
}
// all four caught: the fight starts again, kinder, with everything found kept
export function again(g) { const s = g.s, b = g.def.beats[s.beat.i]; s.allCaught = 0; s.count.restarts++; const tries = ((s.fight && s.fight.tries) || (s.beat.tries || 0)) + 1; const from = { easy: 1, medium: 2, hard: 99 }[s.diff]; s.kindness = clamp(tries - from + 1, 0, 3); s.foes = []; s.shots = []; s.clouds = []; s.suns = []; const p = s.cp; g.place(p.x, p.y, p.z, p.yaw); for (const h of g.heroes) { h.caught = h.taken = 0; h.vigor = T.heroes[h.id].vigor; h.act = null; h.invuln = 2; h.ai = {}; } g.ev('again', { tries, kind: s.kindness }); if (b.k === 'fight') { s.fight = { tries }; const q = s.prog; s.beat = { i: b.i, st: 'on', t: 0 }; startFight(g, b); s.fight.tries = tries; s.fight.next = 2; if (b.anew) b.start(g, s.beat); } else { if (s.fight) s.fight = null; s.beat = { i: b.i, st: 'on', t: 0, tries }; if (b.start) b.start(g, s.beat); } }
export { HEROES };

// "Let the Keeper help": this beat is over, as if it had been done
export function passBeat(g) { const s = g.s, b = g.def.beats[s.beat.i]; if (!b || s.scene) return; s.passed = (s.passed || 0) + 1; for (const h of g.heroes) { h.caught = h.taken = 0; h.vigor = T.heroes[h.id].vigor; } for (const f of s.foes) if (!f.gone) g.ev('shatter', { id: f.id, x: f.x, y: f.y, z: f.z, by: 'keeper' }); s.foes = []; s.shots = []; s.fight = null; if (b.skipTo) b.skipTo(g); if (b.part) g.s.parts[b.part].st !== (b.open || ['open'])[0] && setPart(g, b.part, (b.open || ['open'])[0], 'keeper'); if (b.steps) for (const q of b.steps) if (q.skip && !q.done(g)) q.skip(g); if (s.boss) { s.boss = null; } if (s.beat.st === 'before') begin(g, b); if (s.fight) { s.fight = null; s.foes = []; } g.ev('kept', { i: b.i }); finish(g, b); }
