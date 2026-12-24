// What happens in her hall besides her: who is taken into the crystal, where four small dragons are, and a sword that is put down.
import * as THREE from 'three';
import { DRESS } from './kit.js';
import { mesh, lamp, near, clamp } from './cavern.js';
import { caseOf, swordShape, TALL } from './her.js';
import { blackShell } from './beneathnest.js';
const PI = Math.PI, OF = { joshua: 'speedy', daniel: 'ember', vanessa: 'frosty', michael: 'samson' }, HERO = Object.fromEntries(Object.entries(OF).map(([a, b]) => [b, a])), IDS = Object.keys(OF), P = new THREE.Vector3(), Q = new THREE.Vector3();
DRESS.herhall = (k, { SLAB = null, taken = null, corners = null, J0 = null }) => {
  if (SLAB) k.slabs = SLAB; const six = !!SLAB;
  // ---- 6.6: three people, one after another, and then the four small ones
  if (taken) { const cases = taken.map(([id, x, z], i) => { const c = caseOf(k, id), y = k.h(x, z); c.g.position.set(x, y, z); c.g.rotation.y = Math.atan2(-x, 62 - z); c.g.visible = false; k.root.add(c.g); return { ...c, id, i, e: 0, l: lamp(k, x, 1.4, z, 0x8a5cff, 0, 8), x, z }; });
    k.hear('taken', (e) => { k.fx.shatter(e.x, .2, e.z, 1.8, 40); k.fx.dust(e.x, .1, e.z, 20, 2, [.3, .26, .42]); k.view.cam.bump(1.6); k.fx.light(e.x, 1.5, e.z, 0xa060ff, 120, .9, 16); });
    k.ticks.push((g, dt) => { const n = g.s.beat.i > 4 ? 3 : g.s.boss && g.s.boss.act === 3 ? g.s.vars.taken || 0 : 0; for (const c of cases) { c.e = near(c.e, c.i < n ? 1 : 0, Math.min(1, dt * (c.i < n ? 5 : 50))); c.g.visible = c.e > .02; c.g.scale.set(.6 + .4 * c.e, Math.max(.01, c.e), .6 + .4 * c.e); c.l.power = 16 * c.e; } });
    const sw = mesh(k.own('woodsword', swordShape), k.mat('doorwood')); sw.rotation.set(PI / 2, 0, .5); sw.visible = false; k.root.add(sw); let down = 0; k.hear('putsdown', (e) => { sw.position.set(e.x, k.h(e.x, e.z) + .06, e.z); sw.visible = true; down = 1; }); k.ticks.push((g) => { if (down && g.s.beat.i < 5) { down = 0; sw.visible = false; } }); }
  // ---- 6.7: the shell he has had under his cape
  let egg = null; if (!six) { egg = blackShell(k); egg.scale.setScalar(.34); egg.visible = false; k.root.add(egg); }
  const el = egg && lamp(k, 0, 1, 0, 0xffc060, 0, 6); let fit = 0;
  if (egg) k.ticks.push((g, dt) => { const v = g.s.vars, b = g.s.beat.i, T = v.thorn || {}, on = b === 2 && T.done && T.t > .8; egg.visible = !!on; if (!on) { el.power = 0; fit = 0; return; } fit = near(fit, v.shell ? 1 : 0, Math.min(1, dt * 1.6)); const d = k.view.heroes.daniel, h = g.s.heroes.daniel; d.b.root.getWorldPosition(P); egg.position.set(P.x + Math.sin(h.face) * .34, P.y + .62, P.z + Math.cos(h.face) * .34); egg.rotation.y = h.face + PI + 1.2 * Math.sin(g.s.t * .8) * (1 - fit); egg.userData.u.uGap.value = 1 - fit; egg.userData.u.uLit.value = fit * (.7 + .2 * Math.sin(g.s.t * 2)); Object.assign(el, { x: egg.position.x, y: egg.position.y + .3, z: egg.position.z, power: 12 * fit }); });
  // ---- where the small ones are. In front of somebody, when there is fire; out of sight, when they are in crystal; on her head
  let guard = null; if (six) k.hear('hatchshield', (e) => { guard = { id: OF[e.id], t: 0, x: e.x, y: e.y, z: e.z }; k.fx.gold(e.x, e.y + 1.2, e.z, 24, 4); });
  k.ticks.push((g, dt) => { if (guard) { guard.t += dt; if (guard.t > 2.2) guard = null; } });
  const seats = [[.0, .030, .05], [-.028, .046, -.01], [.030, .046, -.012], [0, .05, -.05]];
  k.nestAt = (id, g) => { const s = g.s, v = s.vars, b = s.beat.i, H = k.her, who = HERO[id], h = s.heroes[who];
    if (six) { if (v.hatch) return null; if (s.boss && s.boss.act === 3 && (v.taken || 0) > ['michael', 'vanessa', 'daniel'].indexOf(who) && who !== 'joshua') return null; if (guard && guard.id === id && H) { const a = Math.atan2(H.st.x - guard.x, H.st.z - guard.z); return [guard.x + Math.sin(a) * 1.5, guard.y + .75, guard.z + Math.cos(a) * 1.5, a, 1, 12]; } return undefined; }
    if (b < 2) { if (who === 'joshua') return b === 0 ? null : v.br && v.br.n >= 3 ? undefined : [h.x + .30 * Math.cos(h.face) + .30 * Math.sin(h.face), h.y, h.z - .30 * Math.sin(h.face) + .30 * Math.cos(h.face), h.face, 0, 8]; return h.busy ? null : undefined; }
    if (b > 2 && b < 5 && !v.climb) { const q = [[-2.6, 66.2], [-3.9, 67.4], [1.2, 66], [3.2, 66.6]][IDS.indexOf(who)]; return [q[0], 0, q[1], Math.atan2(-q[0], 72.5 - q[1]), 0, 4]; }
    if (v.climb && b < 5 && H) { const i = IDS.indexOf(who), q = seats[i], J = H.D.j.head; Q.set(q[0], q[1] + .012, q[2]).applyMatrix4(J.matrixWorld); return [Q.x, Q.y, Q.z, H.st.yaw + (i - 1.5) * .35, 0, 3.2]; }
    if (b === 5 && corners) { const p = corners[who], a = Math.atan2(p.x - 0, p.z - 73), n = v.held ? 1 : .8; return [p.x + Math.sin(a) * n, .02 + (v.held ? .9 : 0), p.z + Math.cos(a) * n, a, v.held ? 1 : 0, 3]; }
    return undefined; };
  // somebody has put the candle down where they can see her face
  if (!six) { const key = lamp(k, 2.6, 1.9, 69.4, 0xffa860, 0, 15), rim = lamp(k, -5.5, 5.5, 75, 0x9a8aff, 0, 16); k.ticks.push((g, dt) => { const on = g.s.scene ? 1 : 0, e = Math.min(1, dt * 3); key.power = near(key.power, on * 30, e); rim.power = near(rim.power, on * 60, e); }); }
  void clamp; void TALL; void J0;
};
