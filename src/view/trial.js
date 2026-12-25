// What a guardian's trial adds to the picture: the light that wanders over the ground, and the ring round loud feet.
import * as THREE from 'three';
import { RING, LINE } from '../sim/trial.js';
import { groundAt } from '../sim/world.js';
const glow = (c, a) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
export class TrialView {
  constructor(view) {
    this.v = view; const R = view.g.def.trial, G = this.root = new THREE.Group(); if (!R) return; view.scene.add(G); G.visible = false;
    if (R.kind === 'ring') { G.add(new THREE.Mesh(new THREE.RingGeometry(RING - .09, RING, 96).rotateX(-Math.PI / 2), glow([1.5, 1.35, 1], .9))); const d = new THREE.CircleGeometry(RING, 64).rotateX(-Math.PI / 2); G.add(new THREE.Mesh(d, glow([.5, .44, .3], .16))); const shaft = new THREE.CylinderGeometry(RING, RING, 1.5, 96, 1, true).translate(0, .75, 0), p = shaft.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(1 - p.getY(i) / 1.5, i * 3, i * 3 + 3); shaft.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = glow([1.1, .95, .65], .32); m.vertexColors = true; G.add(new THREE.Mesh(shaft, m)); }
    if (R.kind === 'quiet') { this.line = new THREE.Mesh(new THREE.RingGeometry(2.36, 2.42, 80).rotateX(-Math.PI / 2), glow([.8, .8, .8], .5)); this.now = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 80).rotateX(-Math.PI / 2), glow([.6, 1.1, 1.5], .8)); G.add(this.line, this.now); }
  }
  update(dt) {
    const g = this.v.g, T = g.s.trial, R = g.def.trial; if (!R) return; const on = this.root.visible = !!T && !T.won && !!g.s.fight; this.lamp = null; if (!on) return;
    if (R.kind === 'ring') { this.root.position.set(T.x, T.y + .12, T.z); this.lamp = { x: T.x, y: T.y + 3.2, z: T.z, color: 0xffe6b8, power: 34, reach: 9 }; }
    if (R.kind === 'quiet') { const h = this.v.heroes[g.s.players[0].hero].b.root.position; this.root.position.set(h.x, groundAt(g.world, g.s, h.x, h.z, h.y + .8).y + .1, h.z); const k = Math.max(.35, T.loud / LINE * 2.4); this.now.scale.set(k, 1, k); this.now.material.color.setRGB(...(T.loud > LINE * .75 ? [2, .7, .35] : [.6, 1.1, 1.5])); }
  }
  dispose() { this.root.removeFromParent(); this.root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
}
