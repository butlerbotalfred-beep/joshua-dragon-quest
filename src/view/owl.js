// Button, the owl who carries the post: a still body from a model, and wings made feather by feather that open when it flies.
import * as THREE from 'three';
import { patch } from './air.js';


// one feather painted once: a shaft, soft barbs, dark bars; used for all of them
let paint = null;
function feather() {
  if (paint) return paint; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); const edge = (t) => 30 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .12 + t * .88))), .42);
  x.beginPath(); x.moveTo(32, 2); for (let i = 0; i <= 40; i++) x.lineTo(32 - edge(i / 40) * .8, 254 - i / 40 * 250); for (let i = 40; i >= 0; i--) x.lineTo(32 + edge(i / 40), 254 - i / 40 * 250); x.closePath(); x.save(); x.clip(); x.fillStyle = '#d9b98a'; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 5; i++) { const y = 26 + i * 44; const g = x.createLinearGradient(0, y - 11, 0, y + 11); g.addColorStop(0, '#6b543a00'); g.addColorStop(.5, '#6b543a'); g.addColorStop(1, '#6b543a00'); x.fillStyle = g; x.fillRect(0, y - 11, 64, 22); }
  x.lineWidth = .8; for (let i = 0; i < 130; i++) { const y = i * 2; for (const s of [-1, 1]) { x.strokeStyle = (i * 7 + s) % 3 ? '#ffffff22' : '#3b2a1833'; x.beginPath(); x.moveTo(32, y + 14); x.lineTo(32 + s * 30, y - 4); x.stroke(); } } x.restore(); x.strokeStyle = '#f2e3c6'; x.lineWidth = 2; x.beginPath(); x.moveTo(32, 254); x.lineTo(32, 10); x.stroke();
  paint = new THREE.CanvasTexture(c); paint.colorSpace = THREE.SRGBColorSpace; paint.anisotropy = 4; return paint;
}
// a wing lying flat: x along the span, z backward. Every point remembers its feather's root, so that the wing can fold and beat
function wing(side) {
  const P = [], U = [], C = [], I = [], S = [], add = (rx, rz, a, len, w, y, tint, sp) => { const n = 5, b = P.length / 3, dx = Math.sin(a), dz = Math.cos(a); for (let i = 0; i <= n; i++) { const t = i / n, k = t * len, sag = -t * t * len * .06; for (const e of [-1, 0, 1]) { const q = e * w * .68; P.push(side * (rx + dx * k + dz * q), y + sag - Math.abs(e) * w * .1, rz + dz * k - dx * q); U.push(.5 + e * .5, t); C.push(...tint); S.push(Math.min(1, Math.max(0, (rx + dx * k) / .62))); } if (i < n) for (const e of [0, 1]) { const o = b + i * 3 + e; side > 0 ? I.push(o, o + 3, o + 1, o + 1, o + 3, o + 4) : I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } } };
  const r = (i, k) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1 + 1) % 1, T = (l, w) => (i) => { const q = l + r(i, 3) * .16; return [q, q * (.93 - w), q * (.84 - w * 1.6)]; }, white = T(.95, 0), gold = T(.72, .12), gray = T(.6, .02);
  for (let i = 0; i < 10; i++) { const t = i / 9; add(.27 + t * .06, -.02 + t * .005, .12 + t * 1.22, .27 + Math.sin(t * 2.5) * .075, .062, .001 * i, white(i), 1); }          // the hand
  for (let i = 0; i < 11; i++) { const t = i / 10; add(.02 + t * .25, .0, -.06 + t * .18, .21 + t * .05, .06, .001 * i, white(i + 20), 0); }                                  // the arm
  for (let i = 0; i < 12; i++) { const t = i / 11; add(.03 + t * .3, -.012, -.02 + t * t * 1.05, .15, .055, .012, gold(i), 0); } for (let i = 0; i < 14; i++) { const t = i / 13; add(.0 + t * .35, -.03, t * t * 1.1, .09, .05, .02, i % 2 ? gray(i) : gold(i + 9), 0); } for (let i = 0; i < 14; i++) { const t = i / 13; add(.0 + t * .36, -.045, t * t * 1.2, .055, .045, .024, gold(i + 40), 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData = { flat: P.slice(), span: S }; return g;
}
export class Owl {
  constructor(m, { height = .62 } = {}) {
    this.root = new THREE.Group(); const s = this.body = new THREE.Group(), o = m.scene.clone(), k = this.k = height / m.tall; o.scale.setScalar(k); o.position.y = -m.low * k; o.traverse((q) => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; if (/lod1/.test(q.name) || /lod1/.test(q.parent.name)) q.visible = false; else this.mesh = q; } }); const pivot = this.pivot = new THREE.Group(); pivot.position.y = height * .5; o.position.y -= height * .5; pivot.add(o); s.add(pivot); this.root.add(s); this.height = height;
    // while it flies the folded wings and the legs of the model are drawn close to the body
    const u = this.u = { uFly: { value: 0 }, uNod: { value: new THREE.Vector2() } }; const mat = this.mesh.material.clone(); patch(mat, (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFly; uniform vec2 uNod;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float w=smoothstep(.25,.34,abs(transformed.x))*smoothstep(.62,.3,transformed.y); transformed.x*=1.0-w*.34*uFly; float leg=smoothstep(-.42,-.8,transformed.y); transformed.y=mix(transformed.y,-.5+(transformed.y+.95)*.25,leg*uFly); transformed.z+=leg*uFly*.0;
        float h=smoothstep(.28,.5,transformed.y); float a=uNod.x*h, c=cos(a), s=sin(a); vec3 q=transformed-vec3(0.0,.3,-.12); q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c); float b=uNod.y*h; q.yz=vec2(q.y*cos(b)-q.z*sin(b),q.y*sin(b)+q.z*cos(b)); transformed=q+vec3(0.0,.3,-.12); }`); }, 'owl'); this.mesh.material = mat;
    const wm = this.wm = new THREE.MeshStandardMaterial({ map: feather(), vertexColors: true, alphaTest: .35, side: THREE.DoubleSide, roughness: .85 }); patch(wm, () => {}, 'wing'); this.wings = [1, -1].map((e) => { const w = new THREE.Mesh(wing(e), wm); w.castShadow = true; w.position.set(e * height * .12, height * .17, -height * .06); pivot.add(w); return w; }); this.t = Math.random() * 6; this.fly = 0; this.want = 0; this.nod = [0, 0]; this.turn = [0, 0]; this.next = 1; this.beat = 1;
  }
  // fly: whether it is in the air; look: a point it watches
  update(dt, { fly = 0, beat = 1, look = null, bank = 0, dive = 0 } = {}) {
    this.t += dt; this.fly += (fly - this.fly) * Math.min(1, dt * (fly ? 9 : 5)); this.beat += (beat - this.beat) * Math.min(1, dt * 4); const f = this.fly, e = f * f * (3 - 2 * f); this.u.uFly.value = e; this.pivot.rotation.x = e * (.85 + dive); this.pivot.rotation.z = -bank * e; this.ph = (this.ph || 0) + dt * (7 + 5 * this.beat); const p = this.ph;
    for (let w = 0; w < 2; w++) { const m = this.wings[w]; m.visible = e > .04; if (!m.visible) continue; const side = w ? -1 : 1, g = m.geometry, F = g.userData.flat, S = g.userData.span, A = g.attributes.position.array, open = Math.max(.12, e), up = Math.sin(p) * .75 * this.beat + .16, lag = Math.sin(p - .9) * .55 * this.beat; m.rotation.x = -.85 * e;     // the wing stays level while the body tips forward
      for (let i = 0, n = S.length; i < n; i++) { const x = F[i * 3] * side, y = F[i * 3 + 1], z = F[i * 3 + 2], s = S[i], a = up + lag * s * s, r = x * (.35 + .65 * open); A[i * 3] = side * (r * Math.cos(a) - y * Math.sin(a)); A[i * 3 + 1] = r * Math.sin(a) + y * Math.cos(a) - Math.cos(p) * .05 * s * z * 4 * this.beat; A[i * 3 + 2] = z * (1 - .12 * s * Math.abs(lag)) + (1 - open) * s * .2; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
    // standing: quick turns of the head, as owls have
    if (this.t > this.next) { this.t = 0; this.next = .7 + Math.random() * 2.4; this.turn = [(Math.random() - .5) * 1.5, (Math.random() - .5) * .3]; } let [a, b] = this.turn; if (look) { const q = this.root.worldToLocal(V.copy(look)); a = Math.max(-2, Math.min(2, Math.atan2(q.x, q.z))) + this.turn[0] * .12; b = -Math.max(-.6, Math.min(.6, Math.atan2(q.y - this.height * .8, Math.hypot(q.x, q.z)))) + this.turn[1] * .3; } const k = Math.min(1, dt * 11); this.nod[0] += (a * (1 - e) - this.nod[0]) * k; this.nod[1] += ((b * (1 - e)) - .62 * e - this.nod[1]) * k; this.u.uNod.value.set(this.nod[0], this.nod[1]);
  }
  dispose() { for (const w of this.wings) w.geometry.dispose(); this.wm.dispose(); this.root.removeFromParent(); }
}
const V = new THREE.Vector3();
