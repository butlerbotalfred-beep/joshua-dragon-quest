// People who are not played: the Keeper, who comes and goes in lantern light wherever the forest's roots reach,
// Button the owl, and anybody a chapter puts on the stage. They follow the story, not the rules.
import * as THREE from 'three';
import { Body, warmEdge, HEIGHT } from './people.js';
import { Cape } from './cloth.js';
import { Face } from './face.js';
import { Owl } from './owl.js';
import { patch } from './air.js';
import { groundAt } from '../sim/world.js';
import { inside } from './camera.js';
const V = new THREE.Vector3(), CAPE = {};      // the Keeper wears his hood and his robe, and that is enough
// where they stand in a scene unless the scene says otherwise: [to the side, forward]
const SPOT = { keeper: [-1.75, -.35], renee: [.2, .5] };
const turn = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; return a + d * k; };

export class Person {
  constructor(id, m, group) {
    this.id = id; const mat = m.mat; if (!mat.userData.edge) { mat.userData.edge = 1; warmEdge(mat, .3); } this.b = new Body(m, { idle: 'Listening_Gesture', height: HEIGHT[id], seed: HEIGHT[id] * 7 }); group.add(this.b.root); this.x = this.y = this.z = 0; this.f = 0; this.v = 0; this.show = 0; this.want = 0; this.to = null; this.look = null; this.jaw = 0;
    // they come out of light, and go back into it
    const u = this.u = { uShow: { value: 0 } }, own = this.b.mats[0].clone(); own.userData = { ...this.b.mats[0].userData, patches: [...(this.b.mats[0].userData.patches || [])] }; const come = (q) => patch(q, (s) => { s.uniforms.uShow = u.uShow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCome;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCome=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCome; uniform float uShow; float cn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); float a=0.0; for(int k=0;k<8;k++){ vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1)); vec3 w=mix(1.0-f,f,o); a+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5453); } return a; }').replace('#include <opaque_fragment>', 'float cg=0.0; if(uShow<.999){ float n=cn(vCome*KK)*.7+cn(vCome*KK*2.7)*.3; float e=n-(1.0-uShow*1.15); if(e<-.1) discard; cg=smoothstep(.09,-.02,e); } outgoingLight+=vec3(4.2,2.3,.8)*cg;\n#include <opaque_fragment>'.replace(/KK/g, (9 / m.tall).toFixed(2))); }, 'come' + m.name); come(own); for (const l of this.b.lod) for (const o of l) if (o.material === this.b.mats[0]) o.material = own; this.b.mats[0] = own;
    this.face = new Face(this.b, id); if (CAPE[id]) { this.cape = new Cape(this.b, CAPE[id]); const cm = this.cape.mesh.material.clone(); cm.userData = { ...this.cape.mesh.material.userData, patches: [...(this.cape.mesh.material.userData.patches || [])] }; if (cm.isMeshStandardMaterial) come(cm); this.cape.mesh.material = cm; group.add(this.cape.mesh); }
  }
  put(x, y, z, f) { this.x = x; this.y = y; this.z = z; this.f = f; if (this.cape) this.cape.fresh = true; this.to = null; }
  talk(len) { this.b.play('Talk_with_Hands_Open', { tag: 'do', from: .4, to: Math.min(3.8, .6 + len), speed: .8, fade: .4, out: .5, weight: .55 }); }
  on(e) { if (e.e === 'line') this.talk(e.len); }
  update(g, dt) {
    const b = this.b; this.show += Math.max(-dt * .8, Math.min(dt * .8, this.want - this.show)); const on = this.show > .01; b.root.visible = on; if (this.cape) this.cape.mesh.visible = on; if (!on) return; this.u.uShow.value = this.show; b.shadow(this.show > .5); let sp = this.pace || 0;
    if (this.to) { const dx = this.to[0] - this.x, dz = this.to[1] - this.z, d = Math.hypot(dx, dz); if (d > .12) { sp = Math.min(1.5, .4 + d); const s = Math.min(1, sp * dt / d); this.x += dx * s; this.z += dz * s; this.y += (groundAt(g.world, g.s, this.x, this.z, this.y + 1.2).y - this.y) * Math.min(1, dt * 10); this.f = turn(this.f, Math.atan2(dx, dz), Math.min(1, dt * 6)); } else if (this.to[2] !== undefined) this.f = turn(this.f, this.to[2], Math.min(1, dt * 3)); }
    b.root.position.set(this.x, this.y, this.z); b.root.rotation.y = this.f; b.look = this.look; b.update(dt, { speed: sp }); b.root.updateMatrixWorld(true); this.face.update(dt, this); if (this.cape) { this.cape.floor = this.y + .03; this.cape.update(dt, 1); }
  }
  head(o) { return this.b.bones.Head ? this.b.bones.Head.getWorldPosition(o).setY(o.y + this.b.height * .035) : o.set(this.x, this.y + this.b.height * .9, this.z); }
}

export class Extras {
  constructor(view) { this.v = view; this.p = new Map(); this.quiet = 0; const c = view.g.def; this.roots = c.keeper !== false && !['frostpeak'].includes((c.data || {}).place); this.talkT = 0; }
  static models(c) { const l = []; if (c.keeper !== false) l.push('keeper'); for (const b of c.beats) { for (const k in (b.folk || {})) if (HEIGHT[k]) l.push(k); if (b.owl) l.push('owl'); } return [...new Set(l)]; }
  get(id) { let p = this.p.get(id); if (!p && this.v.M[id] && id !== 'owl') { p = new Person(id, this.v.M[id], this.v.people); this.p.set(id, p); } return p; }
  ready(id) { if (id === 'owl') { if (!this.owl) { this.owl = new Owl(this.v.M.owl); this.v.people.add(this.owl.root); this.owl.root.visible = false; } } else this.get(id); }
  events(list) { for (const e of list) { if (e.e === 'scene') this.open(e); else if (e.e === 'sceneEnd' || e.e === 'skipped') this.close(e.e === 'skipped'); else if (e.e === 'line') this.line(e); } }
  // a scene begins: everyone it needs is already there when the camera comes
  open(e) {
    const g = this.v.g, sc = g.s.scene; if (!sc || !sc.spot) return; const b = this.beat = g.def.beats[g.s.beat.i], who = new Set(sc.lines.map((l) => this.v.speaker(l))), [ax, ay, az, yaw] = sc.spot, c = Math.cos(yaw), q = Math.sin(yaw), at = (a, f) => [ax + a * c + f * q, az - a * q + f * c]; this.scene = 1;
    for (const id of ['keeper', ...Object.keys(b.folk || {})]) { const spot = (b.folk || {})[id] || (id === 'keeper' && who.has('keeper') && this.roots ? SPOT.keeper : null); if (!spot) continue; const p = this.get(id); if (!p) continue; const [x, z] = at(spot[0], spot[1]); p.put(x, groundAt(g.world, g.s, x, z, ay + 1.2).y, z, spot[2] !== undefined ? yaw + spot[2] : Math.atan2(ax - x, az - z) + (Math.hypot(ax - x, az - z) < .8 ? Math.PI : 0)); p.want = 1; p.show = spot[3] ? 0 : 1; }
    if (b.owl && this.v.M.owl) { this.ready('owl'); const o = b.owl, [x, z] = at(o.at[0], o.at[1]), h = groundAt(g.world, g.s, x, z, ay + 4).y + (o.at[2] || 0), [fx, fz] = at(o.from ? o.from[0] : 5, o.from ? o.from[1] : 13); this.post = { t: 0, s: 'come', to: new THREE.Vector3(x, h, z), from: new THREE.Vector3(fx, h + (o.from ? o.from[2] : 6), fz), len: o.t || 2.6 }; this.owl.root.visible = true; this.owl.fly = 1; }
  }
  close(cut) { this.scene = 0; for (const p of this.p.values()) { p.want = 0; if (cut) p.show = 0; } if (this.post) { if (cut) { this.post = null; this.owl.root.visible = false; } else { this.post.s = 'go'; this.post.t = 0; } } if (this.paper) this.letter(false, this.v.director.reader); }
  // out on the road the Keeper steps from the nearest shadow to say what he has to say
  line(e) {
    const g = this.v.g, who = this.v.speaker(e.id); if (this.scene) return; if (who !== 'keeper' || !this.roots) return; const p = this.get('keeper'); if (!p) return; this.talkT = e.len + 3.5; const l = g.leader(), near = Math.hypot(p.x - l.x, p.z - l.z); if (p.show > .3 && near < 9) return; const w = g.world;
    for (const [ahead, side] of [[5, 1], [5, -1], [7, 1], [7, -1], [3.5, 1.2], [3.5, -1.2]]) { const q = w.at(Math.min(w.length - 1, g.s.prog + ahead + (g.fighting() ? 5 : 0)), 0), a = w.at(q.d ?? g.s.prog + ahead, side * Math.max(1.6, Math.min(3.4, (q.w || 3) - .7))), gr = groundAt(w, g.s, a.x, a.z, q.y + 1.6); if (Math.abs(gr.y - l.y) > 2 || inside(g, a.x, gr.y + 1, a.z)) continue; p.put(a.x, gr.y, a.z, Math.atan2(l.x - a.x, l.z - a.z)); p.show = 0; p.want = 1; this.glow(p, 26); return; }
  }
  glow(p, n) { const fx = this.v.fx; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = .2 + Math.random() * .5; fx.one(p.x + Math.sin(a) * r, p.y + Math.random() * 1.9, p.z + Math.cos(a) * r, Math.sin(a) * .2, .35 + Math.random() * .5, Math.cos(a) * .2, { c: [2.6, 1.6, .6], life: 1 + Math.random(), size: .09, drag: .5 }); } }
  letter(on, id = 'vanessa') { const h = this.v.heroes[id]; if (on && !this.paper) { this.paper = h.b.hold(sheet(), 'RightHand', [.02, .13, .05], [-.5, 0, 0]); h.b.play('mage_soell_cast', { tag: 'read', from: .36, to: .42, speed: .05, hold: true, legs: 0, fade: .5, weight: .75 }); } if (!on && this.paper) { this.paper.removeFromParent(); this.paper = null; h.b.stop('read', .4); } }
  update(dt) {
    const g = this.v.g, l = g.leader(); if (!this.scene && this.talkT > 0) { this.talkT -= dt; const p = this.p.get('keeper'); if (p) { p.f = turn(p.f, Math.atan2(l.x - p.x, l.z - p.z), Math.min(1, dt * 3)); if (this.talkT <= 0 || Math.hypot(p.x - l.x, p.z - l.z) > 15) { this.talkT = 0; p.want = 0; this.glow(p, 18); } } }
    for (const p of this.p.values()) p.update(g, dt); this.fly(dt);
  }
  fly(dt) {
    const o = this.owl, q = this.post; if (!o || !q) return; q.t += dt; const r = o.root; if (q.s === 'come') { const k = Math.min(1, q.t / q.len), e = 1 - (1 - k) * (1 - k), y = 1 - Math.pow(1 - k, 1.6); r.position.lerpVectors(q.from, q.to, e); r.position.y = q.from.y + (q.to.y - q.from.y) * y + Math.sin(k * Math.PI) * -.5; r.rotation.y = Math.atan2(q.to.x - q.from.x, q.to.z - q.from.z); o.update(dt, { fly: k < .93 ? 1 : 0, beat: k > .6 ? 1.3 : .45, dive: k > .7 ? -.7 * (k - .7) / .3 : 0 }); if (k >= 1) { q.s = 'sit'; q.t = 0; this.v.fx.burst && this.v.fx.burst(q.to.x, q.to.y + .3, q.to.z, 5, 1, { k: 5, solid: 1, c: [.85, .75, .6], a: .8, life: 1.4, size: .09 }); } }
    else if (q.s === 'sit') { const c = this.v.talker(), h = c && c.head(V); r.rotation.y = turn(r.rotation.y, Math.atan2(this.v.g.leader().x - r.position.x, this.v.g.leader().z - r.position.z), Math.min(1, dt * 2)); o.update(dt, { look: h || null }); }
    else { const k = q.t / 4; r.position.x += Math.sin(r.rotation.y) * dt * (2 + k * 7); r.position.z += Math.cos(r.rotation.y) * dt * (2 + k * 7); r.position.y += dt * (1.6 + k * 3); r.rotation.y += dt * .25; o.update(dt, { fly: 1, beat: 1.25, bank: .2 }); if (k > 1) { r.visible = false; this.post = null; } }
  }
  dispose() { this.p.clear(); if (this.owl) this.owl.dispose(); }
}
// Renee's letter paper, with a hand that is quick but always legible from a distance as writing
let page = null; function sheet() { if (!page) { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d'); x.fillStyle = '#efe3c4'; x.fillRect(0, 0, 256, 340); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(120,85,40,${Math.random() * .05})`; x.fillRect(Math.random() * 256, Math.random() * 340, Math.random() * 30, Math.random() * 16); } x.strokeStyle = '#33281f'; x.lineWidth = 1.7; for (let i = 0; i < 13; i++) { let px = 26; const y = 44 + i * 21, end = i === 12 ? 120 : 210 + (i * 37 % 20); while (px < end) { const w = 12 + (px * 7 + i * 13) % 26; x.beginPath(); x.moveTo(px, y); for (let q = 0; q < w; q += 3) x.quadraticCurveTo(px + q + 1, y - 3 - ((q * 5 + px + i) % 9), px + q + 3, y + ((q * 3 + i) % 4)); x.stroke(); px += w + 8; } } page = new THREE.CanvasTexture(c); page.colorSpace = THREE.SRGBColorSpace; } const g = new THREE.PlaneGeometry(.2, .27, 4, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) + .135) * 9) * .012 + p.getX(i) ** 2 * .9); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: page, side: THREE.DoubleSide, roughness: .9 })); m.castShadow = true; return m; }
