// The Little Helper as it is seen: a warm light with four quick wings, the ring when it shines, and what the shining finds.
import * as THREE from 'three';
const WARM = [2.6, 1.9, .7], PALE = [1.5, 1.7, 2.1];
const glow = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.16, '#ffe9a8'); r.addColorStop(.4, '#ffb94a55'); r.addColorStop(1, '#ff9a2000'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export class Fireflies {
  constructor(view) { this.v = view; this.l = []; this.flash = []; this.t = 0; }
  make() {
    const root = new THREE.Group(), m = this.m = this.m || new THREE.SpriteMaterial({ map: glow(), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: new THREE.Color(1.7, 1.45, .9) }), s = new THREE.Sprite(m); s.scale.setScalar(.95); root.add(s); const body = new THREE.Mesh(this.gb = this.gb || new THREE.CapsuleGeometry(.045, .11, 4, 10).rotateX(Math.PI / 2), this.mb = this.mb || new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.1), fog: false })); root.add(body);
    const gw = this.gw = this.gw || new THREE.CircleGeometry(.12, 14).scale(1.5, .62, 1).translate(.17, 0, 0).rotateX(-Math.PI / 2), mw = this.mw = this.mw || new THREE.MeshBasicMaterial({ color: 0xfff2cc, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false, fog: false }); const wings = [[1, .3], [-1, .3], [1, -.35], [-1, -.35]].map(([side, turn]) => { const w = new THREE.Mesh(gw, mw), h = new THREE.Group(); h.rotation.y = (side < 0 ? Math.PI : 0) + turn * side; h.add(w); root.add(h); return w; });
    this.v.scene.add(root); return { root, s, wings, k: 0 };
  }
  events(list) {
    const v = this.v; for (const e of list) {
      if (e.e === 'helper') { v.fx.gold(e.x, e.y, e.z, 14, 3); } else if (e.e === 'shine') { v.fx.ground('ring', e.x, v.g.leader().y, e.z, { r: 3.4, time: .4, color: [1.3, .95, .35], out: .3 }); v.fx.burst(e.x, e.y, e.z, 12, 3.4, { k: 1, c: WARM, life: .45, size: .16, drag: 2 }); v.fx.light(e.x, e.y, e.z, 0xffd27a, 46, .5, 12); const f = this.l.find((q) => q.root.position.distanceToSquared({ x: e.x, y: e.y, z: e.z }) < 1); if (f) f.k = 1; }
      else if (e.e === 'twinkle') { for (let i = 0; i < 9; i++) v.fx.one(e.x + (Math.random() - .5) * .5, e.y + .3 + i * .22, e.z + (Math.random() - .5) * .5, 0, .7, 0, { k: 1, c: WARM, life: .8 + i * .07, size: .17 }); } else if (e.e === 'startled') v.fx.burst(e.x, e.y + .25, e.z, 7, 2, { k: 1, c: PALE, life: .4, size: .15, up: 2 });
      else if (e.e === 'wake') { const l = v.g.leader(); this.flash.push({ x: e.x, y: e.y + .5, z: e.z, tx: l.x, ty: l.y + 1, tz: l.z, t: 0 }); }
    }
  }
  update(dt) {
    const L = this.v.g.s.helpers || [], cut = this.v.g.s.scene && this.v.g.s.scene.lock; this.t += dt; while (this.l.length < L.length) this.l.push(this.make()); while (this.l.length > L.length) this.l.pop().root.removeFromParent();
    L.forEach((f, i) => { const q = this.l[i]; q.root.visible = !cut; const p = q.root.position; if (p.lengthSq() === 0 || p.distanceTo(f) > 6) p.set(f.x, f.y, f.z); p.lerp(f, 1 - Math.exp(-dt * 16)); if (Math.hypot(f.vx, f.vz) > .4) q.root.rotation.y = Math.atan2(f.vx, f.vz); q.k = Math.max(0, q.k - dt * 1.8); q.s.scale.setScalar(.9 + .12 * Math.sin(this.t * 5 + i) + q.k * 2.2); q.wings.forEach((w, n) => { w.rotation.z = Math.sin(this.t * 62 + n) * .75; }); if (!cut && Math.random() < dt * 14) this.v.fx.one(p.x, p.y, p.z, 0, -.25, 0, { k: 1, c: WARM, life: .6, size: .07 }); });
    for (const b of this.flash) { b.t += dt / .7; const k = Math.min(1, b.t), e = k * k * (3 - 2 * k); this.v.fx.one(b.x + (b.tx - b.x) * e, b.y + (b.ty - b.y) * e + Math.sin(k * 3.14) * 1.6, b.z + (b.tz - b.z) * e, 0, 0, 0, { k: 1, c: [4, 2.5, .7], life: .35, size: .28 }); } if (this.flash.length && this.flash[0].t >= 1) this.flash.shift();
  }
  lamps(out) { if (this.v.g.s.scene && this.v.g.s.scene.lock) return; for (const q of this.l) { const p = q.root.position; out.push({ x: p.x, y: p.y, z: p.z, color: 0xffcf80, power: 4 + q.k * 16, reach: 7 }); } }
  dispose() { for (const q of this.l) q.root.removeFromParent(); this.l = []; }
}
