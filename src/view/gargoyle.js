// The Gargoyle himself: a tall stone soldier in a long coat. His wings are taken off his arms, where the skeleton had put
// them, and move on their own hinge between the shoulders. In the lamp's beam he is stone; out of it he is awake.
import * as THREE from 'three';
import { Colossus } from './golem.js';
import { bound } from './glass.js';
import { patch } from './air.js';
import { block, ball, ring, tube, lathe, at, join } from './shapes.js';
const near = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- which points belong to a wing. In the model he is 2 high and stands on -1; here he is 4 high and stands on 0
function free(m) {
  if (m.wings) return; m.wings = true;
  m.scene.traverse((o) => {
    if (!o.isSkinnedMesh || o.geometry.attributes.aWing) return; const g = o.geometry, p = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = p.count, w = new Float32Array(n * 4), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), chest = o.skeleton.bones.findIndex((b) => b.name === 'Spine');
    for (let i = 0; i < n; i++) {
      const x = p.getX(i) * 2, y = (p.getY(i) + 1) * 2, z = p.getZ(i) * 2, ax = Math.abs(x), lim = y > 3.1 && ax > .5 ? -.08 : y < 1.9 && ax > .6 ? -.17 : y > 2.35 ? -.27 : -.38, k = sm(lim + .02, lim - .07, z) * sm(.2, .36, ax + (y > 2.2 && y < 2.9 ? .06 : 0)) * (y > .75 ? 1 : 0); w.set([x, y, z, x < 0 ? -k : k], i * 4);
      const a = [I.getX(i), I.getY(i), I.getZ(i), I.getW(i)], b = [W.getX(i), W.getY(i), W.getZ(i), W.getW(i)]; let low = 0; for (let j = 1; j < 4; j++) if (b[j] < b[low]) low = j; const at_ = a.indexOf(chest), q = at_ >= 0 && b[at_] > 0 ? at_ : low; if (q === low && at_ !== low) { b[low] = 0; a[low] = chest; } for (let j = 0; j < 4; j++) b[j] *= 1 - k; b[q] += k; const S = b[0] + b[1] + b[2] + b[3] || 1; for (let j = 0; j < 4; j++) { si[i * 4 + j] = a[j]; sw[i * 4 + j] = b[j] / S; }
    }
    g.setAttribute('aWing', new THREE.BufferAttribute(w, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  });
}
const DEFORM = `attribute vec4 aWing; uniform vec4 uWing; uniform float uSize;
void wingAt(inout vec3 p, inout vec3 n){ float k=abs(aWing.w); if(k<.001) return; float s=aWing.w<0.0?-1.0:1.0; vec3 q=aWing.xyz-vec3(.27*s,2.72,-.3); q.x*=s; vec3 m=vec3(n.x*s,n.y,n.z); q.x*=1.0+uWing.x; q.y*=1.0+uWing.x*.22; float d=max(0.0,length(q.xy)-.3); float a=uWing.z*(.72+.28*smoothstep(0.0,1.2,d)); mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); q.xy=R*q.xy; m.xy=R*m.xy; float b=uWing.y+uWing.w*d*.32; mat2 Y=mat2(cos(b),sin(b),-sin(b),cos(b)); q.xz=Y*q.xz; m.xz=Y*m.xz; q*=uSize; q.x*=s; m.x*=s; vec3 to=q+vec3(.27*s,2.72,-.3); p+=(to-aWing.xyz)*.5*k; n=normalize(mix(n,m,k)); }`;

export class Gargoyle extends Colossus {
  constructor(m, height, { stone = 0, idle = 'Idle' } = {}) {
    free(m); const mat = bound(m.mat), W = { uWing: { value: new THREE.Vector4(0, 0, 0, 0) }, uSize: { value: 1 }, uStone: { value: stone } };
    patch(mat, (s) => { Object.assign(s.uniforms, W); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEFORM).replace('#include <skinnormal_vertex>', 'vec3 wP=vec3(0.0); wingAt(wP,objectNormal);\n#include <skinnormal_vertex>').replace('#include <skinning_vertex>', 'transformed+=wP;\n#include <skinning_vertex>');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uStone;').replace('#include <color_fragment>', `#include <color_fragment>
{ float l=dot(diffuseColor.rgb,vec3(.3,.5,.2)); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.60,.62,.78),vec3(l)*vec3(1.42,1.30,1.12),uStone); }`); }, 'gargoyle');
    super(m, height, 0, idle, mat); this.w = W; this.u = mat.userData.u; mat.envMapIntensity = 1; this.elbow = [2.4, .5, -2.2]; const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); patch(dm, (s) => { Object.assign(s.uniforms, W); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DEFORM).replace('#include <skinning_vertex>', 'vec3 wP=vec3(0.0),wN=vec3(0.0,1.0,0.0); wingAt(wP,wN); transformed+=wP;\n#include <skinning_vertex>'); }, 'gargoyledepth');
    this.root.traverse((o) => { if (o.isMesh) o.customDepthMaterial = dm; }); this.root.rotation.order = 'YXZ'; this.wing = { open: 0, sweep: 0, raise: 0, curl: 0 }; this.stone = stone; this.neck = .55; this.nod = 0; this.worn = []; this.root.updateMatrixWorld(true); this.bind = {}; for (const n of ['Hips', 'Spine', 'Spine01']) this.bind[n] = this.b.bones[n].matrixWorld.clone().invert(); this.inv = new THREE.Matrix4();
  }
  update(dt, stiff) { super.update(dt, stiff); this.tilt('neck', this.neck); this.tilt('Head', this.nod - this.neck * .45); this.root.updateMatrixWorld(true); this.inv.copy(this.root.matrixWorld).invert(); for (const w of this.worn) { w.o.matrix.multiplyMatrices(this.inv, w.b.matrixWorld).multiply(w.at); w.o.matrixWorldNeedsUpdate = true; } }
  // something he wears: made as he stands in the model, 4 high, and from then on it goes with one bone
  wear(name, o) { const b = this.b.bones[name], K = this.b.height / 4, g = new THREE.Group(); g.matrixAutoUpdate = false; g.add(o); this.root.add(g); this.worn.push({ o: g, b, at: this.bind[name].clone().multiply(new THREE.Matrix4().makeScale(K, K, K)) }); return g; }
  // open 0 folded, 1 as wide as they go. sweep: back (+) or forward. The rest follows
  wings(dt, open, sweep = 0, curl = 0, k = 4) { const w = this.wing, e = Math.min(1, dt * k); w.open = near(w.open, open, e); w.sweep = near(w.sweep, sweep, e); w.curl = near(w.curl, curl, e); this.w.uWing.value.set(.62 * w.open, w.sweep, 1.02 * w.open, w.curl); }
  size(s) { this.w.uSize.value = s; }
  turnToStone(dt, on, k = 5) { this.stone = near(this.stone, on ? 1 : 0, Math.min(1, dt * k)); this.w.uStone.value = this.stone; }
  chest(o) { return this.b.bones.Spine.getWorldPosition(o); }
}

// ---- his spear: 4.6 m long, its middle at 0, its point toward +y. The shaft is worn thin where two hands have been
export const spearShape = () => join([lathe([[0, -2.5], [.05, -2.46], [.075, -2.3], [.06, -2.2], [.05, -.7], [.04, -.3], [.05, .05], [.041, .5], [.05, .8], [.055, 1.5], [.1, 1.56], [.1, 1.72], [.055, 1.78], [0, 1.8]], 10)]);
export const spearPoint = () => join([at(new THREE.OctahedronGeometry(1, 0).toNonIndexed(), 0, 2.28, 0, 0, 0, 0, [.17, .62, .045]), at(ring(.085, .03, 14, 6), 0, 1.66, 0, 0, Math.PI / 2), at(block(.42, .06, .05, { cut: .015 }), 0, 1.76, 0), at(tube(.07, .02, .22, 8), 0, -2.6, 0)]);
// what he wears over the coat: a skirt of plates on a belt, and a breastplate with a leaf on it
export const skirtShape = () => { const l = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = (i + r * .5) / 15 * 6.283, c = Math.cos(a), s = Math.sin(a); l.push(at(block(.225, .62 - r * .1, .035, { cut: .012, wob: .008, seed: i + r * 20 }), s * (.50 + .03 * r), 1.36 + r * .1, c * (.42 + .03 * r) + .02, a, -.13)); } l.push(at(ring(1, .055, 40, 8), 0, 1.99, .02, 0, Math.PI / 2, 0, [.47, .39, 1.5])); return join(l); };
export const plateShape = () => { const g = new THREE.SphereGeometry(1, 34, 22, Math.PI * .1, Math.PI * .8, Math.PI * .17, Math.PI * .6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rib = Math.exp(-Math.pow(x / .1, 2)) * .05 + .07 * Math.max(0, y) * (1 - x * x); p.setXYZ(i, x * .52 * (1 + .12 * y), 2.46 + y * .56, .06 + (z + rib) * .43); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g; };
export const leafShape = () => { const l = [at(ball(1, 14), 0, 2.52, .50, 0, -.05, 0, [.13, .19, .035]), at(tube(.012, .02, .18, 6), 0, 2.28, .51)]; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) l.push(at(ball(1, 8), e * .075, 2.46 + i * .07, .51, 0, 0, -e * .8, [.10, .035, .03])); return join(l); };
