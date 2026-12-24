// The Keeper's lessons and the keepsakes: each one does what its card says, and nothing at all without it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { newLab, step, as, put, tap, foe, onlyOne } from './help.js'; import { T } from '../../src/sim/tune.js';
import { LESSONS, KEEPSAKES, B, E, wear, slotsFor, lessonPlaces, ownedOf, suggested } from '../../src/sim/boons.js'; import { hurtHero, shoot } from '../../src/sim/combat.js'; import { Game } from '../../src/sim/sim.js'; import lab from '../../src/chapters/lab.js';
// a field with one of the choices taken
const lab1 = (id, who, o = {}) => { const g = newLab(o), h = as(g, who); onlyOne(g); if (id) { const k = KEEPSAKES.find((q) => q.id === id); if (k) g.refit(null, { [k.hero]: [id] }); else g.refit({ x: { any: id } }); } put(g, h, 0, 40, 0); return { g, h }; };
const arena = (g) => { g.s.fight = { id: 'x', arena: { x: 0, y: 0, z: 40, r: 60 }, t: 0, list: [], dp: 0, dc: 0, combos: 0, caught: 0, tries: 0, called: 0, next: 99, calm: 0 }; };
const both = (id, who, f, o) => { const a = lab1('', who, o), b = lab1(id, who, o); return [f(a.g, a.h), f(b.g, b.h)]; };
const has = (ev, k) => ev.some((e) => e.e === k || e.b === k);
const bolt = (g, h, o = {}) => shoot(g, { k: 'thread', by: 'foe', src: 0, x: h.x, y: h.y + h.h * .6, z: h.z + 5, vx: 0, vz: -14, dmg: 20, life: 2, r: .28, ...o });
const T1 = {
  // after the Bear
  twice: ['joshua', (g, h) => { const z = h.z; tap(g, 'y', 3, 22); tap(g, 'y', 3, 22); return h.z - z; }, (a, b) => b > a + 4],
  mend: ['joshua', (g, h) => { h.vigor = 20; h.calm = 0; foe(g, 'runner', 0, 42); foe(g, 'runner', 0, 44); tap(g, 'y', 3, 14); return h.vigor; }, (a, b) => Math.abs(b - a - 20) < 1],
  threesparks: ['daniel', (g) => { let n = 0; for (const e of tap(g, 'y', 3, 12)) if (e.e === 'shot' && e.k === 'spark') n++; return n; }, (a, b) => a === 1 && b === 3],
  chasesparks: ['daniel', (g, h) => { const f = foe(g, 'runner', 5.5, 45), s = f.shell; g.s.t = 0; h.face = 0; const d = g.s.sliders; g.s.sliders = { ...d, fights: 'hard' }; tap(g, 'y', 3, 90); return s - f.shell; }, (a, b) => b > 0 && b >= a],
  longfrost: ['vanessa', (g) => { const f = foe(g, 'runner', 0, 48); tap(g, 'y', 3, 30); return f.mark ? 1 : 0; }, (a, b) => !a && b],
  deepfrost: ['vanessa', (g) => { const f = foe(g, 'archer', 0, 43); f.shell = 90; tap(g, 'y', 3, 30); step(g, 60 * 3.6 | 0); return f.mark ? 1 : 0; }, (a, b) => !a && b],
  wideslam: ['michael', (g) => { const f = foe(g, 'runner', 0, 45.9), s = f.shell; tap(g, 'y', 3, 30); return s - f.shell; }, (a, b) => !a && b > 0],
  pullslam: ['michael', (g, h) => { const f = foe(g, 'guard', 0, 43.6); tap(g, 'y', 3, 24); return Math.hypot(f.x - h.x, f.z - h.z); }, (a, b) => b < a - 1],
  // after Old Vine
  fifthcut: ['joshua', (g, h) => { const f = foe(g, 'guard', 0, 41.3); f.shell = f.max = 900; let up = 0; for (let i = 0; i < 6; i++) { f.x = 0; f.z = h.z + 1.3; f.face = 0; step(g, 3, { x: 1 }); for (let k = 0; k < 17; k++) { step(g); up = Math.max(up, f.y); } } return up; }, (a, b) => a < .1 && b > .5],
  pullthread: ['joshua', (g, h) => { const f = foe(g, 'guard', 0, 41.3), q = foe(g, 'wolf', 3.4, 40), s = q.shell; f.shell = f.max = 900; for (let i = 0; i < 4; i++) { f.x = 0; f.z = h.z + 1.3; h.face = 0; q.x = h.x + 3.2; q.z = h.z; tap(g, 'x', 3, 17); } return s - q.shell; }, (a, b) => b > a],
  lanternturn: ['daniel', (g, h) => { bolt(g, h, { z: h.z + 3 }); return has(tap(g, 'x', 3, 24), 'sentback'); }, (a, b) => !a && b],
  panic: ['daniel', (g) => { const f = foe(g, 'runner', 0, 44, { shell: 9 }); tap(g, 'y', 3, 40); return f.panic > g.s.t && Math.hypot(f.vx, f.vz) > 1; }, (a, b) => !a && b],
  pathfreeze: ['vanessa', (g) => { const f = foe(g, 'guard', 0, 44); step(g, 70, { y: 1 }); return f.held || 0; }, (a, b) => b > a],
  farthrow: ['michael', (g, h) => { const b = g.s.blocks[0]; put(g, h, b.x, b.z - 1.2, 0); step(g, 40, { y: 1 }); const z = h.z; step(g, 3); tap(g, 'x', 3, 80); return b.z - z; }, (a, b) => b > a + 1],
  burstthrow: ['michael', (g, h) => { const b = g.s.blocks[0]; put(g, h, b.x, b.z - 1.2, 0); step(g, 40, { y: 1 }); step(g, 3); return has(tap(g, 'x', 3, 80), 'burst'); }, (a, b) => !a && b],
  // after the Golem
  longslow: ['joshua', (g, h) => { const f = foe(g, 'guard', 0, 42), t = g.s.t; tap(g, 'b', 2, 0); hurtHero(g, h, 9, f); return f.slowUntil - t; }, (a, b) => b > a + 1.5],
  leavedecoy: ['joshua', (g, h) => { const f = foe(g, 'guard', 0, 42); tap(g, 'b', 2, 0); hurtHero(g, h, 9, f); return (g.s.decoys || []).length; }, (a, b) => !a && b === 1],
  sunfollows: ['daniel', (g, h) => { step(g, 100, { y: 1 }); step(g, 200, { mz: -1 }); const o = g.s.suns[0]; return Math.hypot(o.x - h.x, o.z - h.z); }, (a, b) => b < 3 && a > 8],
  sunheals: ['daniel', (g, h) => { step(g, 100, { y: 1 }); const v = g.s.heroes.vanessa; put(g, v, h.x + 1, h.z); v.ai = { asked: { x: v.x, y: v.y, z: v.z } }; v.vigor = 10; v.calm = -99; step(g, 90); return v.vigor; }, (a, b) => b > a + 8],
  icedouble: ['vanessa', (g) => { tap(g, 'b', 3, 5); return (g.s.decoys || []).length; }, (a, b) => !a && b === 1],
  icepatch: ['vanessa', (g) => { const f = foe(g, 'runner', 0, 40.2); tap(g, 'b', 3, 5); return (f.held || 0) > .3; }, (a, b) => !a && b],
  bracereturn: ['michael', (g, h) => { step(g, 30, { b: 1 }); bolt(g, h); return has(step(g, 40, { b: 1 }), 'sentback'); }, (a, b) => !a && b],
  bracefamily: ['michael', (g, h) => { const d = g.s.heroes.daniel, f = foe(g, 'guard', 0, 48); put(g, d, 0, h.z - 9); d.vigor = 80; step(g, 40, { b: 1 }); d.invuln = 0; const v = d.vigor; hurtHero(g, d, 40, f); return v - d.vigor; }, (a, b) => b < a * .3],
  // after the Yeti
  longrun: ['joshua', (g, h) => { step(g, 20, { y: 1 }); return h.run; }, (a, b) => b > a + 1],
  flatrun: ['joshua', (g) => { const f = foe(g, 'guard', 0, 44), s = f.shell; step(g, 60, { y: 1 }); return s - f.shell; }, (a, b) => b > a],
  embers: ['daniel', (g) => { foe(g, 'guard', 0, 46); tap(g, 'y', 3, 60); return (g.s.patches || []).length; }, (a, b) => !a && b === 1],
  twicemarked: ['daniel', (g) => { const f = foe(g, 'guard', 0, 44, { block: 0 }); f.block = 0; g.hurt(f, 1, 'strike', 'daniel', 'burning'); g.hurt(f, 1, 'strike', 'vanessa', 'chilled'); return f.mark ? f.mark.k : ''; }, (a, b) => !a && b === 'burning'],
  ribbontwo: ['vanessa', (g, h) => { const f = foe(g, 'guard', -.7, 45), q = foe(g, 'guard', .8, 45.4); step(g, 40, { x: 1 }); step(g, 6); return [f, q].filter((o) => o.z < h.z + 3.4).length; }, (a, b) => a === 1 && b === 2],
  ribbonfreeze: ['vanessa', (g) => { const f = foe(g, 'guard', 0, 45); let m = 0; for (let i = 0; i < 90; i++) { step(g, 1, { x: 1 }); m = Math.max(m, f.held || 0); } return m; }, (a, b) => !a && b > .5],
  wheelthree: ['michael', (g) => { const l = [foe(g, 'guard', 0, 44), foe(g, 'guard', 4, 46), foe(g, 'guard', -2, 49)], s = l.map((f) => f.shell); step(g, 60, { x: 1 }); step(g, 160); return l.filter((f, i) => f.shell < s[i]).length; }, (a, b) => b > a && b === 3],
  wheelstay: ['michael', (g) => { const f = foe(g, 'guard', 0, 48.4); f.shell = f.max = 900; step(g, 60, { x: 1 }); step(g, 170); return 900 - f.shell; }, (a, b) => b > a * 1.8],
  // after the Gargoyle
  runrescue: ['joshua', (g, h) => { const d = g.s.heroes.daniel; put(g, d, 2.6, 40); d.caught = 1; d.vigor = 0; let n = 0; while (d.caught && n++ < 120) step(g, 1, { rb: 1 }); return n; }, (a, b) => b < 40 && a > 100],
  firstcrack: ['joshua', (g) => { arena(g); const f = foe(g, 'giant', 0, 41.6), q = foe(g, 'archer', 9, 60); f.gone = 1; f.hidden = 1; const w = foe(g, 'wolf', 0, 41.2); tap(g, 'x', 3, 20); return !!w.cracked && !q.cracked; }, (a, b) => !a && b],
  sunthrow: ['daniel', (g, h) => { step(g, 100, { y: 1 }); step(g, 60); const o = g.s.suns[0]; return Math.hypot(o.x - h.x, o.z - h.z); }, (a, b) => b > a + 5],
  sunsplit: ['daniel', (g) => { step(g, 110, { y: 1 }); step(g, 3); return g.s.suns.length; }, (a, b) => a === 1 && b === 3],
  wardone: ['vanessa', (g, h) => { tap(g, 'y', 3, 20); const f = foe(g, 'guard', 0, 48), v = h.vigor; h.invuln = 0; hurtHero(g, h, 30, f); return v - h.vigor; }, (a, b) => a > 20 && b === 0],
  wardall: ['vanessa', (g) => { tap(g, 'y', 3, 20); const f = foe(g, 'guard', 0, 48), d = g.s.heroes.daniel; d.vigor = 80; d.invuln = 0; hurtHero(g, d, 60, f); return 80 - d.vigor; }, (a, b) => Math.abs(a - b - B.wardAll) < 1],
  unmoved: ['michael', (g, h) => { const f = foe(g, 'guard', 0, 42); h.invuln = 0; hurtHero(g, h, 30, f); return Math.hypot(h.vx, h.vz) + h.still; }, (a, b) => a > 1 && b === 0],
  heave: ['michael', (g, h) => { const f = foe(g, 'guard', 0, 42), q = foe(g, 'wolf', 2, 41); h.invuln = 0; hurtHero(g, h, 30, f); return Math.hypot(q.vx, q.vz); }, (a, b) => !a && b > 5],
  // ---- keepsakes
  wolfcord: ['joshua', (g) => { const q = foe(g, 'guard', 6, 50); for (let i = 0; i < 3; i++) { const f = foe(g, 'runner', 0, 42); g.hurt(f, 999, 'strike', 'vanessa'); step(g, 12); g.hurt(f, 5, 'strike', 'joshua'); } return q.held || 0; }, (a, b) => !a && b > 1],
  ropeknot: ['joshua', (g, h) => { arena(g); const m = g.s.heroes.michael; put(g, m, 1, 40); const f = foe(g, 'guard', 0, 46), q = foe(g, 'wolf', 3, 47); return has(tap(g, 'rb', 3, 20), 'windring') && !!f && !!q; }, (a, b) => !a && b],
  ribbon: ['joshua', (g) => { const d = g.s.heroes.daniel; put(g, d, .4, 43); d.caught = 1; d.vigor = 0; tap(g, 'y', 3, 14); return d.caught; }, (a, b) => a === 1 && b === 0],
  marble: ['joshua', (g, h) => { const f = foe(g, 'guard', 0, 42); tap(g, 'b', 2, 0); hurtHero(g, h, 9, f); return (g.s.decoys || []).some((d) => d.k === 'marble'); }, (a, b) => !a && b],
  drum: ['joshua', (g) => { const f = foe(g, 'guard', 9, 60); g.s.t = 6; const s = f.shell; g.hurt(f, 10, 'strike', 'joshua'); const x = s - f.shell; g.s.t = 6.3; g.hurt(f, 10, 'strike', 'joshua'); return x / (s - x - f.shell); }, (a, b) => Math.abs(a - 1) < .01 && Math.abs(b - 1.5) < .01],
  fork: ['joshua', (g) => { const f = foe(g, 'runner', 0, 42), q = foe(g, 'runner', 4, 43); for (const o of [f, q]) g.hurt(o, 999, 'strike', 'vanessa'); step(g, 12); tap(g, 'y', 3, 14); return q.gone > 0; }, (a, b) => !a && b],
  cricket: ['daniel', (g, h) => { const p = Object.values(g.def.parts).find((q) => ['berry', 'stone', 'treasure', 'friend'].includes(q.k)); if (!p) return 'none'; put(g, h, p.x + 5, p.z); g.refreshNear(); return has(step(g, 160), 'cricket'); }, (a, b) => b === 'none' || !a && b],
  spectacles: ['daniel', (g) => { arena(g); foe(g, 'guard', 0, 46, { wait: 0 }); g.s.atkGap = 99; return has(step(g, 200), 'foresee'); }, (a, b) => !a && b],
  coal: ['daniel', (g) => { const f = foe(g, 'archer', 9, 60); g.hurt(f, 1, 'strike', 'daniel', 'burning'); return f.mark.until - g.s.t; }, (a, b) => Math.abs(b - 2 * a) < .01],
  papercrown: ['daniel', (g) => { for (const o of g.heroes) if (o.id !== 'daniel') o.caught = 1; const f = foe(g, 'guard', 9, 60), s = f.shell; g.hurt(f, 10, 'strike', 'daniel'); return s - f.shell; }, (a, b) => Math.abs(b - 2 * a) < .01],
  fireflies: ['daniel', (g) => { const f = foe(g, 'archer', 0, 42.4), s = f.shell; step(g, 10); return s - f.shell; }, (a, b) => !a && b > 5],
  handmirror: ['daniel', (g, h) => { step(g, 40, { y: 1 }); bolt(g, h); return has(step(g, 30, { y: 1 }), 'sentback'); }, (a, b) => !a && b],
  thimble: ['vanessa', (g, h) => { arena(g); const f = foe(g, 'guard', 0, 42); for (let i = 0; i < 2; i++) { h.invuln = 0; hurtHero(g, h, 999, f); if (!i) var one = h.caught; } return [one, h.caught].join(); }, (a, b) => a === '1,1' && b === '0,1'],
  whistle: ['vanessa', (g) => { arena(g); step(g, 3, { lt: 1 }); return g.heroes.filter((o) => o.invuln > 2).length; }, (a, b) => !a && b === 4],
  mitten: ['vanessa', (g, h) => { const d = g.s.heroes.daniel, f = foe(g, 'guard', 0, 48); put(g, d, 1.2, 40); d.caught = 1; g.free(d, h); d.invuln = 0; hurtHero(g, d, 999, f); return d.caught; }, (a, b) => a === 1 && b === 0],
  dancecard: ['vanessa', (g, h) => { arena(g); const m = g.s.heroes.michael; for (const o of g.heroes) if (o !== h && o !== m) put(g, o, 30, 90); put(g, m, 1, 40); g.s.cdT.iceBlock = 9; foe(g, 'guard', 0, 44); const p = g.prompt(h); return p ? p.k : ''; }, (a, b) => a !== 'skate' && b === 'skate'],
  thumbharp: ['vanessa', (g, h) => { h.vigor = 20; step(g, 100, { y: 1 }); step(g, 5); put(g, h, -4, 45, Math.PI / 2); h.vigor = 20; h.calm = -99; return has(step(g, 90, { y: 1 }), 'chord') && h.vigor > 30; }, (a, b) => !a && b],
  musicbox: ['vanessa', (g) => { arena(g); const f = foe(g, 'guard', 0, 44); step(g, 150); return f.slowUntil > g.s.t ? f.slowBy : 1; }, (a, b) => a === 1 && b === .5],
  apron: ['michael', (g, h) => { const b = g.s.blocks[0]; put(g, h, b.x, b.z - 1.2, 0); step(g, 40, { y: 1 }); step(g, 3); return has(tap(g, 'x', 3, 80), 'flour'); }, (a, b) => !a && b],
  carabiner: ['michael', (g, h) => { const f = foe(g, 'wolf', 0, 47); f.shell = f.max = 60; step(g, 60, { x: 1 }); step(g, 70); return Math.hypot(f.x - h.x, f.z - h.z); }, (a, b) => b < a - 2],
  brake: ['michael', (g, h) => { const f = foe(g, 'guard', 0, 42), q = foe(g, 'wolf', 1, 44); q.st = 'roam'; f.st = 'strike'; step(g, 2, { b: 1 }); hurtHero(g, h, 9, f); return [f.t < -2, q.st === 'rest'].join(); }, (a, b) => a === 'false,false' && b === 'true,true'],
  glove: ['michael', (g) => { const f = foe(g, 'wolf', 0, 41.6); g.hurt(f, 1, 'strike', 'daniel', 'burning'); step(g, 30, { y: 1 }); step(g, 20); return f.z; }, (a, b) => b > a + 3],
  flask: ['michael', (g) => { arena(g); const d = g.s.heroes.daniel, f = foe(g, 'guard', 0, 48); put(g, d, 2, 41); d.vigor = 80; d.invuln = 0; hurtHero(g, d, 130, f); return d.vigor; }, (a, b) => a < 20 && b >= 40],
  weight: ['michael', (g, h) => { const b = g.s.blocks[0], f = foe(g, 'guard', b.x, b.z + 6); put(g, h, b.x, b.z - 1.2, 0); step(g, 40, { y: 1 }); assert.ok(h.carry); h.invuln = 0; hurtHero(g, h, 999, f); return h.caught; }, (a, b) => a === 1 && b === 0],
};
for (const [id, [who, f, ok]] of Object.entries(T1)) test(id, () => { const [a, b] = both(id, who, f); assert.ok(ok(a, b), `without: ${JSON.stringify(a)}, with: ${JSON.stringify(b)}`); });
test('Ice Path goes up a wall once she has learned it', () => { const go = (id) => { const g = newLab(), h = as(g, 'vanessa'); onlyOne(g); if (id) g.refit({ x: { v: id } }); g.world.solid({ x: 0, z: 47, hx: 4, hz: 2, h: 3 }); put(g, h, 0, 40, 0); step(g, 110, { y: 1 }); const top = Math.max(...g.s.ice.map((o) => o.y)); step(g, 80, { mz: 1 }); return [top, h.y]; }; assert.ok(go('')[0] < 1); const [top, y] = go('pathclimb'); assert.ok(top > 2.8 && y > 2.8, top + ' ' + y); });
test('every lesson and every keepsake has a check here', () => { const all = [...LESSONS.flatMap((l) => l.pair.map((p) => p.id)), ...KEEPSAKES.map((k) => k.id)]; assert.equal(LESSONS.length, 20); assert.equal(KEEPSAKES.length, 24); assert.equal(new Set(all).size, 64); assert.deepEqual(all.filter((id) => !T1[id] && id !== 'pathclimb'), []); });
test('one keepsake each, two from 3.7, and they can be put away again', () => { assert.equal(slotsFor(['1.2', '3.6']), 1); assert.equal(slotsFor(['3.7']), 2); const w = {}; wear(w, 'wolfcord', 1); wear(w, 'drum', 1); assert.deepEqual(w.joshua, ['drum']); wear(w, 'fork', 2); assert.deepEqual(w.joshua, ['drum', 'fork']); wear(w, 'drum', 2); assert.deepEqual(w.joshua, ['fork']); assert.deepEqual(ownedOf({ '1.3/wolfcord': 'treasure', '1.3/honey': 'stone' }, 'joshua').map((k) => k.id), ['wolfcord']); });
test('the choice is kept in a save and works after loading', () => { const g = new Game(lab, { diff: 'easy', lessons: { '1.7': suggested('1.7') }, worn: { daniel: ['coal'] } }); assert.ok(g.has('mend') && g.has('coal') && !g.has('twice')); const q = new Game(lab, { state: g.save() }); assert.ok(q.has('mend') && q.has('coal')); assert.deepEqual(lessonPlaces(['0', '1.7', '2.6']), ['1.7', '2.6']); });
void E; void T;
