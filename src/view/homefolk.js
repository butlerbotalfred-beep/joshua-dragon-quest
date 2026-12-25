// Hollows who keep house: glass people in clean aprons and good coats, who carry empty trays, sit down at empty plates
// and laugh with no sound. They are the same dark glass as the soldiers were; only what they have put on is different.
import * as THREE from 'three';
import { addMaterial } from './kit.js';
import { block, tube, ball, ring, lathe, at, join } from './shapes.js';
import { surface } from './surface.js';
import { hollow } from './glass.js';
import { patch } from './air.js';
import { Body, seat } from './people.js';
import { near, clamp } from './cavern.js';
const PI = Math.PI, X = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
addMaterial('apron', () => surface('cloth', { scale: 2.2, color: 0xf4efe6, side: THREE.DoubleSide, bump: .5 }));
const bare = (g) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
// a piece of cloth bent round a body: from angle a to b (0 is the front), its radius and height row by row, with folds that grow downward
export function wrap(rows, a, b, folds = 7, deep = .1, seg = 34) {
  const P = [], I = [], n = rows.length; for (let j = 0; j < n; j++) for (let i = 0; i <= seg; i++) { const u = a + (b - a) * i / seg, [y, r, flat = .72] = rows[j], f = 1 + deep * (j / (n - 1)) ** 1.5 * Math.sin(u * folds + j * .3); P.push(Math.sin(u) * r * f, y, Math.cos(u) * r * f * flat); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const p = j * (seg + 1) + i; I.push(p, p + seg + 1, p + 1, p + 1, p + seg + 1, p + seg + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = g.toNonIndexed(); o.computeVertexNormals(); return o;
}
// What they wear is cut out of their own shape: the same skin once more, a finger's width further out, and only where the cloth goes.
// So a sleeve bends where the arm bends. r is a place on the body in shares of its height: x to the side, y up, z to the front.
const CUT = {
  apron: `float a=atan(r.x,r.z); float side=abs(r.x);
    if(r.y<.565){ if(side>.185||r.z<-.2||r.y<.165+.05*smoothstep(.75,1.25,abs(a))) return vec4(0.0); float back=step(1.3,abs(a)); if(back>.5&&r.y<.545) return vec4(0.0); if(side>.15) return vec4(0.0);
      float hem=smoothstep(.006,.0,abs(r.y-.2-.05*smoothstep(.75,1.25,abs(a)))); float pocket=step(abs(side-.055),.028)*step(abs(r.y-.44),.03)*step(0.0,r.z); return vec4(vec3(.93,.90,.84)*(1.0-.16*hem-.1*pocket)*(.9+.1*sin(a*17.0+r.y*9.0)),1.0); }
    if(r.y<.775&&r.z>0.0&&side<.068-.02*smoothstep(.6,.77,r.y)) return vec4(vec3(.93,.90,.84)*(1.0-.14*smoothstep(.004,.0,abs(r.y-.755))),1.0);
    if(r.y>=.755&&r.y<.87&&abs(side-.052)<.013) return vec4(.93,.90,.84,1.0); if(r.z<0.0&&r.y>.55&&r.y<.8&&abs(side-(.012+(r.y-.55)*.17))<.012) return vec4(.93,.90,.84,1.0); return vec4(0.0);`,
  coat: `float side=abs(r.x); vec3 wool=gWool, white=vec3(.93,.91,.87); if(side>.135&&r.y<.8&&side>.135+.0*r.y){ if(side>.278) return vec4(0.0); if(side>.264) return vec4(white,1.0); return vec4(side>.25?gTrim*.7+wool*.3:wool,1.0); }
    if(r.y>.85) return vec4(0.0); if(r.y>.815&&side<.062) return vec4(white,1.0); if(r.y<mix(.525,.405,smoothstep(.03,-.03,r.z))) return vec4(0.0);
    if(r.z>0.0){ float v=mix(.004,.052,smoothstep(.575,.79,r.y)); if(r.y>.785&&r.y<.812&&side<.034&&side*.55+.004>abs(r.y-.7985)) return vec4(vec3(.05,.05,.07),1.0); if(side<v&&r.y>.57) return vec4(white*(1.0-.2*smoothstep(.0035,.0,abs(r.x))),1.0); if(side<v+.016&&r.y>.57) return vec4(gTrim,1.0); float bt=length(vec2(side-.034,fract(r.y*22.0)/22.0-.0227)); if(bt<.0065&&r.y<.66&&r.y>.53) return vec4(.85,.62,.25,1.0); }
    return vec4(wool,1.0);`,
  gown: `float side=abs(r.x); vec3 white=vec3(.93,.91,.87); if(side>.19&&r.y<.8){ if(side>.272) return vec4(0.0); return vec4(side>.256?white:gWool,1.0); } if(r.y>.845||r.y<.03) return vec4(0.0); if(r.y>.785&&side<.11) return vec4(white*(.86+.14*sin(atan(r.x,r.z)*34.0)),1.0);
    float a=atan(r.x,r.z); float fold=r.y<.55?.84+.16*sin(a*13.0+sin(r.y*7.0)):1.0; vec3 c=gWool*fold; if(abs(r.y-.556)<.013||abs(r.y-.09)<.012) c=gTrim; return vec4(c,1.0);`,
};
const CLOTHES = { apron: ['apron', 0xffffff, 0xffffff], livery: ['coat', 0x1d2a4a, 0xb58a3c], black: ['coat', 0x16161d, 0x2b2b36], brown: ['coat', 0x4a2a22, 0x7a4b2c], night: ['gown', 0xb9c4de, 0xe8ecf6], silk: ['gown', 0x1d4a46, 0xb58a3c] };
const cut = (name) => { const [how, wool, trim] = CLOTHES[name], m = new THREE.MeshStandardMaterial({ roughness: .86, metalness: 0, side: THREE.DoubleSide });
  return patch(m, (s) => { s.uniforms.gWool = { value: new THREE.Color(wool) }; s.uniforms.gTrim = { value: new THREE.Color(trim) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=vec3(position.x*.5,position.y*.5+.5,position.z*.5); transformed+=normalize(normal)*(.022+.014*smoothstep(.5,.2,vR.y));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR; uniform vec3 gWool,gTrim;\nvec4 wear(vec3 r){ ${CUT[how]} }`)
      .replace('#include <map_fragment>', 'vec4 wo=wear(vR); if(wo.a<.5) discard; { vec2 w=vec2(vR.x+vR.z,vR.y)*420.0; float weave=.94+.06*sin(w.x)*sin(w.y); diffuseColor.rgb=wo.rgb*weave; }'); }, 'wear' + name); };
for (const n of Object.keys(CLOTHES)) addMaterial('wear' + n, () => cut(n));
// what stands off the body: a cap, and the big bow at the back
const LOOSE = {
  bow: ['apron', 'Hips', () => join([-1, 1].flatMap((s) => [at(ball(.03, 9), s * .037, .55, -.115, 0, 0, s * .4, [1.3, .75, .45]), at(block(.022, .15, .006, { cut: .002 }), s * .024, .42, -.128, 0, .12, s * .12)]))],
  cap: ['apron', 'Head', () => join([at(ball(.079, 18), 0, .952, -.016, 0, -.25, 0, [1.04, .66, 1.12]), at(wrap([[0, .08, 1.1], [-.014, .093, 1.1]], -PI, PI, 18, .06, 60), 0, .945, -.012, 0, -.25)])],
};
export const KIND = { maid: ['townswoman', 'apron', ['bow', 'cap']], footman: ['townsman', 'livery', []], cook: ['baker', 'apron', ['bow']], butler: ['townsman', 'black', []], tall: ['townswoman', 'night', []], lady: ['townswoman', 'silk', []], lord: ['townsman', 'brown', []], child: ['joshua', '', []], child2: ['daniel', '', []] };
export const FOLK_MODELS = ['townsman', 'townswoman', 'baker'];
export class Folk {
  constructor(k, kind, { height = 0, seed = 1, idle = 'Listening_Gesture' } = {}) {
    const [model, dress, loose] = KIND[kind], m = k.models && k.models[model]; this.k = k; this.kind = kind; this.mat = hollow(); this.mat.opacity = .93; this.mat.color.set(0x231736); this.u = this.mat.userData.u; this.ear = 0; this.f = 0; this.bow = 0; this.sit = 0; this.low = 0; this.t = seed;
    if (!m) { this.none = 1; this.root = new THREE.Group(); return; } const h = height || (model === 'townsman' ? 1.86 : 1.74), b = this.b = new Body(m, { height: h, mat: this.mat, idle, run: 'none', seed }); this.root = b.root; k.root.add(b.root); b.root.updateMatrixWorld(true);
    const skins = []; b.root.traverse((o) => { if (o.isSkinnedMesh) skins.push(o); }); if (dress) for (const o of skins) { const q = new THREE.SkinnedMesh(o.geometry, k.mat('wear' + dress)); q.bind(o.skeleton, o.bindMatrix); q.position.copy(o.position); q.quaternion.copy(o.quaternion); q.scale.copy(o.scale); q.receiveShadow = true; q.frustumCulled = false; o.parent.add(q); for (const l of b.lod) if (l.includes(o)) { l.push(q); break; } } b.now = -1; b.detail(0); this.mat.forceSinglePass = true;
    for (const w of loose) { const [mat, bone, make] = LOOSE[w], o = b.bones[bone]; if (!o) continue; const q = new THREE.Mesh(k.own('wear' + w, make), k.mat(mat)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; M.compose(X.set(0, 0, 0), Q.identity(), new THREE.Vector3(h, h, h)); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld).invert().multiply(b.root.matrixWorld).multiply(M); o.add(q); }
  }
  // something carried: hangs before the chest, and does not swing
  carry(o, y = .62, z = .36) { o.position.set(0, y * this.b.height, z); this.root.add(o); this.has = o; return this; }
  put(x, y, z, yaw) { this.root.position.set(x, y - this.low, z); this.f = yaw; this.root.rotation.y = yaw; }
  update(dt, { speed = 0, look = null, ear = 0 } = {}) {
    if (this.none) return; const b = this.b; this.t += dt; if (this.k.eye) { const far = b.root.position.distanceTo(this.k.eye); b.detail(far < (b.now === 0 ? 13 : 12) ? 0 : 1); } b.look = look; b.update(dt, { speed }); const B = b.bones, tw = (o, x, y = 0, z = 0) => { if (o) o.quaternion.multiply(Q.setFromEuler(E.set(x, y, z))); };
    if (this.bow > .001) { tw(B.Spine02, .55 * this.bow); tw(B.Spine01, .35 * this.bow); tw(B.neck, .3 * this.bow); }
    if (this.sit > .001) seat(b, this.sit); this.ear = near(this.ear, ear, Math.min(1, dt * 6)); this.u.gWind.value = this.ear * .8;
  }
}
export { seat };
export const SEATED = .235;      // how far they come down, in shares of their height, to sit at .46 m

// ---- things in their hands
export const trayShape = () => join([at(lathe([[0, 0], [.27, 0], [.31, .035], [.32, .035], [.28, -.012], [0, -.012]], 34), 0, 0, 0, 0, 0, 0, [1.25, 1, .85]), ...[-1, 1].map((s) => at(ring(.055, .011, 14, 6), s * .41, .03, 0, 0, PI / 2, 0))]);
export const linenPile = () => join([0, 1, 2, 3, 4].map((i) => at(block(.46 - i % 2 * .03, .055, .34, { cut: .022, wob: .012, seed: i + 2 }), (i % 3 - 1) * .008, i * .058, 0)));
export const duster = () => join([at(tube(.011, .009, .34, 7), 0, 0, 0), ...Array.from({ length: 16 }, (_, i) => at(ball(.03, 6), Math.sin(i * 2.4) * .034, .36 + (i % 5) * .032, Math.cos(i * 2.4) * .034, 0, 0, 0, [1, 1.5, 1]))]);
export const spoonShape = () => join([at(tube(.011, .013, .42, 8), 0, 0, 0), at(ball(.042, 12), 0, .44, 0, 0, 0, 0, [.8, 1.1, .36])]);
export { clamp };
