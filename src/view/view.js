// The whole picture: builds a chapter's place, puts its people in it and draws what the rules engine says.
import * as THREE from 'three';
import { AIR, Light, lookOf } from './air.js';
import { Screen, LEVEL } from './screen.js';
import { Kit, SHAPE } from './kit.js';
import { onTable } from '../sim/parts.js';
import { fluff } from './fluff.js';
import { NEAR } from './contrast.js';
import './woods.js';
import './wild.js';
import './deep.js';
import './canopy.js';
import './tangle.js';
import './vine.js';
import './cavern.js';
import './golem.js';
import './warmdoor.js';
import './ashslope.js'; import './works.js'; import './rails.js'; import './forge.js'; import './dark.js'; import './frost.js'; import './frostvillage.js'; import './frostriver.js'; import './frostpass.js'; import './frostgallery.js'; import './frosthall.js'; import './frostslope.js'; import './frostgarden.js'; import './frostsummit.js'; import './cragroad.js'; import './craglamp.js'; import './cragbells.js'; import './cragmemory.js'; import './cragscales.js'; import './cragmirror.js'; import './cragavenue.js'; import './cragwatch.js'; import './cragvault.js';
import './homefolk.js'; import './homerooms.js'; import './beneathhome.js'; import './beneathgate.js'; import './beneathriver.js'; import './beneathnest.js'; import './beneathdoors.js';
import './heart.js';
import './her.js';
import './herhall.js';
import './homecastle.js';
import './festival.js'; import './doorsteps.js'; import './owlpost.js'; import './clinkers.js'; import './quietgarden.js'; import './whileasleep.js';
import './lastpage.js';
import './flight.js';
import { skyline } from './sky.js';
import { Fx } from './fx.js';
import { Camera } from './camera.js';
import { Hero, Foe, modelsFor, setPeople, sleeperModels } from './cast.js';
import { Weaver } from './weaver.js';
import { model, loadGlb, Body, forget, noCasters } from './people.js';
import { texturesReady, fresh, sweep } from './surface.js';
import { HEROES, T } from '../sim/tune.js';
import { block, at, join, ring } from './shapes.js';
import { play } from './react.js';
import { Extras } from './extras.js';
import { Beasts } from './beasts.js';
import { Nestlings } from './hatchling.js';
import { Director } from './director.js';
import { Moments } from './moments.js';
import { Boons } from './boons.js'; import { TrialView } from './trial.js'; import { Fireflies } from './firefly.js';
import { Castle } from './castle.js';
import './opening.js';
import './valley.js';
import { warm } from './warm.js';
import { shell } from './glass.js';
import { lineText } from '../sim/chapter.js';
export class View {
  constructor(canvas, { quality = 'high', keep = false, settings = {} } = {}) { this.scene = new THREE.Scene(); this.cam3 = new THREE.PerspectiveCamera(46, 16 / 9, .12, 420); this.screen = new Screen(canvas, this.scene, this.cam3, { quality, keep }); this.light = new Light(this.scene, this.screen.r); this.light.onLook = (L) => this.screen.setLook(L); this.set = settings; this.screen.view = this; this.acc = 0; this.hold = 0; this.foes = new Map(); this.shots = new Map(); this.people = new THREE.Group(); this.scene.add(this.people); this.stay = new Set(this.scene.children); this.apply(); }
  apply() { const L = this.screen.level; this.light.shadows(this.screen.cut.shadowOff ? 0 : L.shadow, L.reach * (this.screen.cut.reach || 1)); this.screen.comfort(this.set); if (this.kit) this.kit.level = { ...L, grass: L.grass * (this.screen.cut.grass || 1), near: this.screen.cut.tris ? 3 : L.near }; }
  // people and creatures further off than a few meters wear their coarser body; a little slack, so that nobody flickers between the two
  bodies() { const n = (this.kit.level || this.screen.level).near, c = this.cam3.position, set = (b) => { if (b && b.lod && b.lod.length > 1) b.detail(b.root.position.distanceTo(c) < n + (b.now === 0 ? .8 : 0) ? 0 : 1); }; for (const k in this.heroes) set(this.heroes[k].b); for (const v of this.foes.values()) set(v.b); }
  async load(game, onStep = () => {}) {
    const c = game.def, L = this.screen.level; this.g = game; onStep('light'); fresh(); const need = new Set(); for (const b of c.beats) { if (b.foes) for (const k in b.foes) need.add(k); if (b.more) for (const d in b.more) for (const k in b.more[d]) need.add(k); } for (const k of c.kinds || []) need.add(k); for (const R of Object.values(c.rides || {})) for (const q of R.things) if (q.k === 'board') need.add(q.kind || 'runner');
    const names = [...HEROES, ...modelsFor([...need]), ...(c.sleepers ? sleeperModels : []), ...(c.cast || []), ...Extras.models(c), ...Beasts.models(c), ...Nestlings.models(c), ...Moments.models(c), ...Castle.models(c)], M = this.M = {}; forget(names); await Promise.all([...new Set(names)].map(async (n) => { M[n] = n === 'tickler' && this.set.roundSpiders ? fluff() : await model(n); })); onStep('people'); setPeople(M);
    this.fx = new Fx(this.scene, { parts: L.parts }); const k = this.kit = new Kit(c, this.scene, { level: L }); k.fx = this.fx; k.models = M; k.eye = this.cam3.position; k.view = this; const zones = this.zones = (c.lights || [[0, c.lookId || 'woods-day']]); await this.light.set(zones[0][1], this.yawOf(zones[0][0])); for (const z of [...zones.slice(1), ...(c.moreLooks || []).map((n) => [0, n])]) await this.light.env(lookOf(z[1]).sky); this.light.sweep([...zones.map((z) => z[1]), ...(c.moreLooks || [])].map((n) => lookOf(n).sky)); await k.build(); onStep('place'); if (c.skyline !== false) this.line = skyline(this.scene, c.skyline || {});
    const [wheel, lantern] = await Promise.all([loadGlb('wheel'), loadGlb('lantern')]); const prop = (s, h) => { const o = s.scene, b = new THREE.Box3().setFromObject(o), q = h / (b.max.y - b.min.y), g = new THREE.Group(); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; if (/lod1/.test(m.name) || /lod1/.test(m.parent.name)) m.visible = false; } }); o.scale.multiplyScalar(q); b.getCenter(o.position).multiplyScalar(-q); g.add(o); return g; }; this.wheel = prop(wheel, .74); { const m = this.rim = new THREE.Mesh(join([at(new THREE.CylinderGeometry(.374, .374, .066, 44, 1, true).rotateX(Math.PI / 2)), ...[-1, 1].map((s) => at(ring(.37, .012, 44, 6), 0, 0, s * .033))]), this.kit.mat('brass')); m.castShadow = true; m.visible = false; this.wheel.add(m); }   // the smith's mend: from the Old Forge on
    const lan = prop(lantern, .33); lan.children[0].position.y -= .17; const flame = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 1) })); flame.position.y = -.2; lan.add(flame);
    this.heroes = {}; const seen = c.little ? new THREE.Group() : this.people; for (const id of HEROES) this.heroes[id] = new Hero(id, M[id], seen, { wheel: this.wheel, lantern: lan }); this.cam = new Camera(this.cam3); this.cam.bend = c.camera || null; this.extras = new Extras(this); this.beasts = new Beasts(this); this.nest = new Nestlings(this); this.director = new Director(this); this.moments = new Moments(this); this.boons = new Boons(this); this.trial = new TrialView(this); this.lights = new Fireflies(this); this.snap(); this.apply(); this.ice = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, .86, .14, 9), k.mat('ice'), 60); this.ice.receiveShadow = true; this.ice.count = 0; this.ice.frustumCulled = false; this.scene.add(this.ice); this.blocks = new Map(); this.suns = []; if (c.beats.some((b) => b.film === 'castle')) { this.castle = new Castle(this); await this.castle.build(); } if (c.dress3d) c.dress3d(this); if (this.debug) this.scene.traverse((o) => { const p = o.geometry && o.geometry.attributes.position; if (p) for (let i = 0; i < p.array.length; i++) if (Number.isNaN(p.array[i])) { console.error('bad shape', o.type, o.name, o.material && o.material.userData.surface, p.count, i); break; } }); this.update(0, 1, false); sweep(); await texturesReady(); await warm(this, this.spares([...need], c), (k) => onStep('warm', k)); this.settled(); onStep('ready');
  }
  // one of everything that may appear later in the chapter
  spares(kinds, c) {
    const l = []; for (const id of ['keeper', ...Extras.models(c)]) if (this.M[id]) this.extras.ready(id); kinds.forEach((k, i) => { const n = modelsFor([k])[0]; if (this.M[n] || k === 'weaver') { const g = new THREE.Group(), f = new (k === 'weaver' ? Weaver : Foe)({ id: -1 - i, kind: k, x: 0, y: 0, z: 0, face: 0 }, this.M[n], g, this.fx); f.b.update(0, {}); l.push(g); } });
    for (const k of ['wheel', 'thread', 'web', 'snow', 'spark']) l.push(makeShot(this, { k, x: 0, y: 0, z: 0, vx: 0, vz: 1 }).o); for (const k of ['ice', 'stone']) l.push(makeBlock(this, { k, r: .5, h: .5 })); l.push(new THREE.Mesh(this.kit.own('caughtshell', () => shell(3, 1.2)), this.kit.mat('crystal'))); if (this.kit.spares) l.push(...this.kit.spares()); return l;
  }
  // what can be used, opened, lit or broken near the leader now: high contrast draws a line round it
  marked() { const g = this.g, l = g.leader(), out = []; for (const id in this.kit.parts) { const v = this.kit.parts[id], p = g.s.parts[id], d = g.def.parts[id]; if (!p || !d || !v.g.visible || (v.p.x - l.x) ** 2 + (v.p.z - l.z) ** 2 > NEAR * NEAR || d.off && d.off(g)) continue; const t = onTable(d, p.st); if (t && Object.keys(t).length || d.k === 'berry' && p.st !== 'taken') out.push(v.g); } return out; }
  yawOf(d) { return this.g.world.at(d + 2).yaw; }
  snap() { for (const id of HEROES) { const h = this.g.s.heroes[id], v = this.heroes[id]; v.prev = { x: h.x, y: h.y, z: h.z }; v.face_ = h.face; v.cape.fresh = true; } }
  // for looking into a picture: the name of the thing at a point of it (0 to 1, from the top left)
  under(x, y) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), this.cam3); const q = r.intersectObjects(this.scene.children, true).filter((i) => i.object.visible).slice(0, 3); return q.map((i) => { const b = i.object.userData.batch, m = i.object.material; let n = i.object.name || i.object.geometry.type + ' in ' + ((i.object.parent && i.object.parent.name) || (i.object.parent && i.object.parent.position.toArray().map((v) => v.toFixed(0)).join())); if (b && i.batchId !== undefined) n = b.nameOf(i.batchId); return { n, m: (m && m.name) || '', at: [i.point.x, i.point.y, i.point.z].map((v) => +v.toFixed(1)), d: +i.distance.toFixed(1) }; }); }
  snapOne(id) { const h = this.g.s.heroes[id], v = this.heroes[id]; v.prev = { x: h.x, y: h.y, z: h.z }; v.cape.fresh = true; }
  pad(id, a, b, ms) { if (this.onRumble && this.g.isPlayer(id)) this.onRumble(id, a, b, ms); }
  speaker(line) { const l = lineText(line); return l ? l.who.toLowerCase() : ''; }
  // the crystal that closes round somebody who has been caught
  caughtFx(id, on) { const v = this.heroes[id]; if (v.shell) { v.shell.removeFromParent(); v.shell = null; } if (on) { v.shell = new THREE.Mesh(this.kit.own('caughtshell', () => shell(3, 1.2)), this.kit.mat('crystal')); v.shell.scale.setScalar(v.b.height / 1.5); v.b.root.add(v.shell); } }
  // the Keeper's lights run ahead for five seconds, along the path and then to the thing itself
  way() { this.wayT = 5; this.wayD = 0; }
  lead(dt) {
    if (!(this.wayT > 0)) return; this.wayT -= dt; const g = this.g, s = g.s, w = g.world, l = g.leader(), b = g.def.beats[s.beat.i]; if (!b) return; const q = b.steps && s.beat.st === 'on' ? b.steps.find((x) => !x.done(g)) : null, at = (q && q.at) || (b.part && s.beat.st === 'on' ? g.def.parts[b.part] : null), end = at ? null : Math.max(b.to || b.d, s.prog + 8);
    this.wayD = (this.wayD + dt * 9) % 13; for (let i = 0; i < 3; i++) { const d = (this.wayD + i * 4.3) % 13; let x, z; if (at && Math.hypot(at.x - l.x, at.z - l.z) < 16) { const D = Math.hypot(at.x - l.x, at.z - l.z), k = Math.min(1, d / Math.max(1, D)); x = l.x + (at.x - l.x) * k; z = l.z + (at.z - l.z) * k; } else { const to = at ? w.progress(at.x, at.z, s.prog, at.y).d : end, p = w.at(s.prog + Math.sign(to - s.prog || 1) * Math.min(d, Math.abs(to - s.prog)), 0); x = p.x; z = p.z; } this.fx.one(x + Math.sin(s.t * 5 + i) * .25, w.height(x, z) + .9 + Math.sin(s.t * 3 + i * 2) * .2, z, 0, .25, 0, { c: [2.2, 1.9, 1.35], life: .7, size: .34 }); }
  }
  before() { for (const id of HEROES) { const h = this.g.s.heroes[id], p = this.heroes[id].prev; p.x = h.x; p.y = h.y; p.z = h.z; } for (const f of this.g.s.foes) { const v = this.foes.get(f.id); if (v) { v.prev = v.prev || {}; v.prev.x = f.x; v.prev.y = f.y; v.prev.z = f.z; } } }
  talker() { const k = this.director.talk; return k && k.p; }
  // a tunnel that has been walked before: everybody and the eye are moved by the same step, so that nobody sees it
  slide(dx, dz) { for (const id of HEROES) { const v = this.heroes[id]; if (v.prev) { v.prev.x += dx; v.prev.z += dz; } v.cape.fresh = true; } for (const d of this.nest.m.values()) { d.p.x += dx; d.p.z += dz; } this.cam.at.x += dx; this.cam.at.z += dz; }
  events(list) { for (const e of list) if (e.e === 'slip' && e.dx !== undefined) this.slide(e.dx, e.dz);   // somebody whose foot slips is called the same, and moves nothing
    if (this.castle) this.castle.events(list); this.extras.events(list); this.nest.events(list); this.director.events(list); this.lights.events(list); for (const e of list) { if (e.e === 'boon') this.boons.on(e); this.moments.on(e); this.kit.on(e); } for (const e of list) { const h = this.heroes[e.id]; if (h) h.on(e); const f = this.foes.get(e.id); if (f) f.on(e); if (!(this.g.def.bare && this.g.def.bare(this.g))) play(this, e); } }
  who() { const s = this.g.s, L = s.players.filter((p) => !s.heroes[p.hero].taken || s.players.length === 1); return (L.length ? L : s.players).map((p) => { const v = this.heroes[p.hero].b.root.position, h = this.g.s.heroes[p.hero]; return { x: v.x, y: v.y, z: v.z, on: h.on }; }); }
  // k: how far between the last two steps of the rules this picture lies
  update(dt, k = 1, draw = true) { if (this.rim) { const r = this.g.s.parts.rim; this.rim.visible = r ? r.st === 'done' : this.g.def.id >= '3.6'; }
    const g = this.g, s = g.s; if (this.castle && this.castle.on && this.castle.aside) this.castle.update(dt); if (this.castle && this.castle.on && !this.castle.aside) { this.director.update(dt); this.castle.update(dt); this.cam.update(g, this.who(), dt, { shake: 0 }); this.fx.dim = 0; this.fx.steady = this.castle.k.lights; this.fx.update(dt, this.cam3, this.light, this.screen.ph); if (draw) this.screen.render(dt); return; } this.director.update(dt); for (const id of HEROES) this.heroes[id].update(g, s.heroes[id], k, dt, g.isPlayer(id)); s.heroes && HEROES.forEach((id, i) => AIR.aFeet.value[i].set(s.heroes[id].x, s.heroes[id].y, s.heroes[id].z, 1));
    for (const f of s.foes) { if (f.hidden) continue; let v = this.foes.get(f.id); if (!v) { const n = f.kind === 'twin' && f.who || modelsFor([f.kind])[0]; if (!this.M[n] && f.kind !== 'weaver') continue; v = new (f.kind === 'weaver' ? Weaver : Foe)(f, this.M[n], this.people, this.fx); this.foes.set(f.id, v); } v.update(g, f, k, dt); } for (const [id, v] of this.foes) if (!s.foes.some((f) => f.id === id)) { v.dispose(); this.foes.delete(id); }
    this.boarders(g, k, dt);
    this.extras.update(dt); this.beasts.update(dt); this.nest.update(dt); this.moments.update(dt); this.boons.update(dt); this.trial.update(dt); this.lights.update(dt); this.moving(dt); this.lead(dt); this.cam.update(g, this.who(), dt, { shake: this.set.shake ?? 1, front: this.set.chase !== 'behind', lean: this.set.lean }); this.zone(dt); if (g.def.memory) this.people.visible = !g.def.memory(g); if (g.def.guise) { this.people.visible = false; this.kit.lantern = 0; } const c = this.cam3.position, d = this.cam3.getWorldDirection(DIR); d.y = 0; d.normalize(); this.light.mist(g.def.mistAt ? g.def.mistAt(g) : g.world.at(s.prog).y, dt); this.light.follow(this.heroes[s.players[0].hero].b.root.position, d, dt); this.kit.update(g, dt, c); if (this.kit.bump) { this.cam.bump(this.kit.bump); this.kit.bump = 0; } this.fx.dim = (this.light.look || {}).dust; this.fx.steady = this.lamps(); this.fx.update(dt, this.cam3, this.light, this.screen.ph); if (this.kit.motes) for (const m of this.kit.motes) { m.uniforms.px.value = this.screen.ph; m.uniforms.few.value = this.set.calm ? .3 : 1; } if (draw) { this.bodies(); this.gathered(); this.screen.render(dt); }
  }
  gathered() { const G = this.kit.groundG; if (G && G.userData.near) G.userData.near(this.cam3.position, (this.kit.level || {}).land || 45); if (this.kit.gather) this.kit.gather.frame(this.cam3, (this.kit.level || {}).small || 190); }
  // the lantern is Daniel's, but it can be lent: a chapter says who has it (`c.lantern`)
  lent() { const d = this.heroes.daniel, f = this.g.def.lantern, id = (typeof f === 'function' && f(this.g)) || 'daniel', h = this.heroes[id]; if (!d || !d.item || this.lanAt === h || !h) return; if (this.lanAt && this.lanAt !== d) this.lanAt.hung = null; if (h === d) { d.grip.add(d.item); d.hung = d.grip; } else { h.spare = h.spare || h.b.hold(new THREE.Group(), 'LeftHand', [0, .06, 0], [0, 0, 0]); h.spare.add(d.item); h.hung = h.spare; d.hung = null; } this.lanAt = h; }
  lamps() { this.lent(); const l = [], s = this.g.s, L = this.light.look || {}; const d = this.heroes.daniel; if (d && d.item) { d.item.getWorldPosition(P); const H = s.heroes[(this.lanAt || d).id]; if (H) { P.x += (P.x - H.x) * .9 + Math.sin(H.face) * .35; P.z += (P.z - H.z) * .9 + Math.cos(H.face) * .35; P.y += .3; } /* the light stands a little away from whoever carries it, or it burns out their face and coat */ l.push({ x: P.x, y: P.y - .1, z: P.z, color: 0xffc480, power: (L.lantern ?? 2.2) * (this.director.on ? .3 : 1) * (this.kit.lantern ?? 1), reach: this.kit.lanternFar || 9, decay: this.kit.lanternFar ? 1.15 : 2 }); } for (const o of s.suns) l.push({ x: o.x, y: o.y + .5, z: o.z, color: 0xffb868, power: 26 * Math.min(1, o.life), reach: o.r + 5 }); for (const o of this.kit.lights) l.push(o); if (this.trial.lamp) l.push(this.trial.lamp); this.lights.lamps(l); for (const o of s.shots) if (o.k === 'spark' || o.k === 'coal') l.push({ x: o.x, y: o.y, z: o.z, color: 0xff9040, power: 10, reach: 8 }); return l; }
  // the light changes while walking from one part of a chapter to the next
  zone(dt) { const Z = this.zones; if (Z.length < 2 && !this.g.def.lookFor) return; const p = this.g.s.prog; let i = 0; while (i < Z.length - 1 && p >= Z[i + 1][0]) i++; const F = this.g.def.lookFor, N = (q) => (F ? F(this.g, q) : q), n = Z[i + 1], soft = (n && n[2]) || 26, k = n ? Math.max(0, Math.min(1, 1 - (n[0] - p) / soft)) : 0, key = i + ':' + k.toFixed(2) + (F ? N(Z[i][1]) + (n ? N(n[1]) : '') : ''); if (key !== this.zkey) { this.zkey = key; this.light.mix(N(Z[i][1]), N(n ? n[1] : Z[i][1]), k, this.yawOf(Z[i][0]), n ? this.yawOf(n[0]) : 0); } }
  // things that fly, float or are carried
  moving(dt) {
    const s = this.g.s, fx = this.fx; for (const o of s.shots) { let v = this.shots.get(o.id); if (!v) { v = makeShot(this, o); this.shots.set(o.id, v); this.scene.add(v.o); } v.o.position.set(o.x, o.y, o.z); if (v.tick) v.tick(o, dt); } for (const [id, v] of this.shots) if (!s.shots.some((o) => o.id === id)) { v.o.removeFromParent(); this.shots.delete(id); }
    const I = this.ice; let n = 0; for (const d of s.ice) { if (n >= 60) break; O.position.set(d.x, d.y - .05, d.z); O.rotation.set(0, d.x * 3 + d.z, 0); const g = Math.min(1, (T.gifts.icePath.life - d.life) * 7 + .1) * Math.min(1, d.life * 2); O.scale.set(1.12 * g, 1, 1.12 * g); O.updateMatrix(); I.setMatrixAt(n++, O.matrix); } for (const p of this.boons.ice) { if (n >= 60) break; const g = Math.min(1, p.life); O.position.set(p.x, p.y + .01, p.z); O.rotation.set(0, p.x * 3, 0); O.scale.set(p.r * g, .4, p.r * g); O.updateMatrix(); I.setMatrixAt(n++, O.matrix); } I.count = n; if (n) I.instanceMatrix.needsUpdate = true;
    for (const b of s.blocks) { let v = this.blocks.get(b.id); if (!v) { v = makeBlock(this, b); this.blocks.set(b.id, v); this.scene.add(v); } v.position.set(b.x, b.y, b.z); } for (const [id, v] of this.blocks) if (!s.blocks.some((o) => o.id === id)) { v.removeFromParent(); this.blocks.delete(id); }
    s.suns.forEach((o) => { if (Math.random() < dt * 30) fx.fire(o.x + (Math.random() - .5) * .3, o.y - .2, o.z + (Math.random() - .5) * .3, .55); fx.one(o.x, o.y, o.z, 0, 0, 0, { c: [3.4, 2, .7], life: .12, size: 1.1 + .1 * Math.sin(s.t * 9), a: .5 }); }); for (const c of s.clouds) if (Math.random() < dt * 26) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * c.r; fx.mist(c.x + Math.sin(a) * r, (c.y || 0) + .4 + Math.random(), c.z + Math.cos(a) * r, 1.8); }
    for (const id of HEROES) { const h = s.heroes[id]; if (h.act && h.act.k === 'grow') { const x = h.x + Math.sin(h.face) * .8, z = h.z + Math.cos(h.face) * .8, k = Math.min(1, h.act.t / 1.4); fx.one(x, h.y + 1.1, z, 0, 0, 0, { c: [3.2, 1.9, .7], life: .12, size: .4 + 1.3 * k }); if (Math.random() < dt * 40) fx.fire(x, h.y + .9, z, .3 + k * .5); } if (!this.people.visible) continue; if (h.run > 0 || h.act && h.act.k === 'dash') fx.wind(h.x, h.y + .2, h.z, -h.vx * .15, -h.vz * .15, 1); if (h.glide && !(s.mount && s.mount.kind === 'wings') && Math.random() < dt * 20) fx.wind(h.x, h.y + 1, h.z, -h.vx * .2, -h.vz * .2, 1); }
  }
  // whoever has jumped aboard hangs on at the side of what carries us, until two of us have shaken it off
  boarders(g, k, dt) {
    const m = g.s.mount, L = this.hangers = this.hangers || new Map(), on = m && m.aboard || [], R = m && (g.def.rides || {})[m.id]; for (const r of on) { const n = modelsFor([r.kind])[0]; if (!this.M[n]) continue; const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), e = r.side * ((R && R.hang) || 1.35), wild = r.st === 'loose', x = m.x + fx * r.u - fz * e, z = m.z + fz * r.u + fx * e;
      const f = { id: 9e5 + r.id, kind: r.kind, x, z, y: m.y + ((R && R.hangY) ?? .25) + (r.t < .4 ? Math.sin(r.t / .4 * Math.PI) * 1.1 : 0) - (wild ? .25 : 0), vx: 0, vz: 0, vy: 0, face: m.yaw + r.side * (1.5708 + (wild ? .5 * Math.sin(g.s.t * 22) : 0)), on: true, h: .9, r: .4, st: wild ? 'wind' : 'roam', windK: .6, shell: wild ? .01 : 1, max: 1, cracked: wild }; let v = L.get(r.id); if (!v) L.set(r.id, v = new Foe(f, this.M[n], this.people, this.fx)); v.last = f; v.update(g, f, 1, dt); }
    for (const [id, v] of L) if (!on.some((r) => r.id === id)) { this.fx.shatter(v.last.x, v.last.y, v.last.z, .9, 16); v.dispose(); L.delete(id); }
  }
  // nobody of the family is cut off at the knees: a little wider first, then the camera bows
  whole() {
    const c = this.cam3, P = new THREE.Vector3(), foot = () => { c.updateProjectionMatrix(); c.updateMatrixWorld(); let y = 1; for (const h of Object.values(this.g.s.heroes)) { P.set(h.x, h.y, h.z).project(c); if (P.z < 1 && Math.abs(P.x) < 1.1) y = Math.min(y, P.y); } return y; };
    for (let i = 0; i < 40 && foot() < -.9; i++) { if (c.fov < 56) c.fov += 1; else c.rotateX(-.012); }
  }
  // a still picture from a chosen place, for the bookmarked views
  still(v) { const w = this.g.world, a = w.at(v.d, v.side || 0), b = w.at(v.look[0], v.look[2] || 0), H = (x, z, p) => (v.road ? p.y : w.height(x, z)); const y = H(a.x, a.z, a), dx = Math.sin(a.yaw), dz = Math.cos(a.yaw); const x = a.x - dx * (v.back || 0), z = a.z - dz * (v.back || 0); this.cam3.fov = v.fov || 46; this.cam3.updateProjectionMatrix(); this.cam3.position.set(x, Math.max(H(x, z, a) + .3, y + (v.up || 1.6)), z); this.cam3.lookAt(b.x, H(b.x, b.z, b) + v.look[1], b.z); if (v.eye) { this.cam3.position.set(...v.eye); this.cam3.lookAt(...v.aim); } this.cam3.updateMatrixWorld(); if (v.cast && !v.eye) this.whole(); this.cam.shot = { update: () => { this.cam.fov = this.cam3.fov; if (this.screen.focus) this.screen.focus.enabled = false; return true; } }; }
  info() { const r = this.screen.r.info; return { calls: r.render.calls, tris: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures, w: this.screen.pw, h: this.screen.ph }; }
  // The end of a chapter: its shapes and pictures leave the graphics card, whatever is needed again goes back there with the next one.
  // May be called again after a chapter that could not be opened, so nothing is thrown away twice.
  dispose() {
    if (this.director) this.director.stop(); const later = this.old = this.old || new Set(), all = () => [...this.people.children, ...this.scene.children.filter((q) => !this.stay.has(q))]; for (const o of all()) this.gone(o, later);
    for (const k of ['nest', 'boons', 'trial', 'lights', 'extras', 'beasts', 'kit', 'castle']) if (this[k]) { this[k].dispose(later); this[k] = null; }
    for (const o of all()) o.removeFromParent();
    noCasters(); this.foes.clear(); this.shots.clear(); if (this.blocks) this.blocks.clear(); this.store = null; this.kept = 0;
  }
  // the materials are kept until the next chapter has been prepared: programs both of them use need not be made twice
  gone(root, later) {
    const pic = (t) => { if (!t || !t.isTexture) return; if (t.renderTarget) t.renderTarget.dispose(); else t.dispose(); };
    root.traverse((o) => { if (o.geometry) for (const g of [o.geometry, o.userData.fine, o.userData.far]) if (g && g.dispose) g.dispose(); if (o.skeleton) o.skeleton.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { later.add(m); for (const v of Object.values(m)) pic(v); if (m.uniforms) for (const u of Object.values(m.uniforms)) pic(u && u.value); } });
  }
  settled() { if (this.old) for (const m of this.old) m.dispose(); this.old = null; }
}
const DIR = new THREE.Vector3(), P = new THREE.Vector3(), O = new THREE.Object3D();
function makeShot(v, o) {
  const fx = v.fx; if (o.k === 'wheel') { const w = v.wheel.clone(); w.scale.setScalar(1.1); const g = new THREE.Group(); g.add(w); return { o: g, tick: (s, dt) => { w.rotation.x += dt * 24; g.rotation.y = Math.atan2(s.vx, s.vz) + Math.PI / 2; } }; }
  const g = new THREE.Group(); if (o.k === 'thread' || o.k === 'web') { const m = new THREE.Mesh(new THREE.ConeGeometry(.07, .9, 6).rotateX(Math.PI / 2), v.kit.mat('crystal')); if (o.k === 'thread') g.add(m); return { o: g, tick: (s) => { g.rotation.y = Math.atan2(s.vx, s.vz); fx.one(s.x, s.y, s.z, 0, 0, 0, o.k === 'web' ? { k: 5, solid: 1, c: [.8, .8, .85], a: .5, life: .3, size: .4 } : { c: [1.1, .45, 2], life: .25, size: .3 }); } }; }
  if (o.k === 'snow') { const m = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), new THREE.MeshStandardMaterial({ color: 0xeaf3ff, roughness: .9 })); g.add(m); return { o: g }; }
  return { o: g, tick: (s) => { fx.one(s.x, s.y, s.z, 0, 0, 0, { c: [4.5, 2.4, .8], life: .1, size: .55 }); for (let i = 0; i < 2; i++) fx.one(s.x, s.y, s.z, (Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5, { k: 6, c: [3.4, 1.2, .3], life: .28, size: .3 }); } };
}
function makeBlock(v, b) { if (SHAPE[b.look]) return SHAPE[b.look](v.kit, b); const m = new THREE.Mesh(block(b.r * 2, b.h, b.r * 2, { cut: b.k === 'ice' ? .1 : .07, wob: .05, n: 3 }), v.kit.mat(b.k === 'ice' ? 'ice' : b.look || 'stone')); m.castShadow = m.receiveShadow = true; return m; }
