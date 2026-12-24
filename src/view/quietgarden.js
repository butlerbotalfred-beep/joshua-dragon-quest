// s4 The Quiet Garden: seven beds of snow going down a mountain like stairs, a rake as long as a boat, and the one who holds it.
// What has been raked is drawn on one sheet for each garden: height in the red, the feet of somebody small in the green, a hint of warmth in the blue.
import * as THREE from 'three';
import { DRESS, addMaterial } from './kit.js';
import { block, tube, ball, ring, cord, at, join } from './shapes.js';
import { surface, water, worldSpace } from './surface.js';
import { AIR, addLook, lookOf, patch } from './air.js';
import { mesh, lamp, near, clamp, smooth, heap, icicles, firs, crag, peaks, snowy, TAU } from './frost.js';
import { rockShape } from './scatter.js';
import { cageLamp } from './machines.js';
import { motes } from './sky.js';
import { Colossus } from './golem.js';
import { Body } from './people.js';
import { maker } from '../core/rng.js';
import { wrap } from '../core/math.js';
const PI = Math.PI, SIZE = 1024, TINES = 7, V = new THREE.Vector3(), W3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// ---- one whole day
const DAY = lookOf('frost-noon'), day = (n, o) => addLook('garden-' + n, { ...DAY, clouds: .3, lantern: .5, fogHeight: .0005, ...o });
day('morning', { sky: 'sunrise', sun: '#ffc48e', sunPower: 3.5, sunHeight: 13, sunSide: 66, skyPower: .5, fill: '#a4bce8', fogColor: '#4a6ca8', fogTowardSun: '#a8683c', fogDensity: .0036, zenith: '#2450a0', exposure: .9, bloom: .08 });
day('forenoon', { sun: '#ffe6c4', sunPower: 2.9, sunHeight: 24, sunSide: 58, skyPower: .44, fogDensity: .003, exposure: .86, bloom: .05 }); day('noon', { sunPower: 2.5, sunHeight: 33, sunSide: 38, skyPower: .42, exposure: .84, bloom: .05 });
day('late', { sun: '#ffd49a', sunPower: 3.1, sunHeight: 19, sunSide: -52, skyPower: .44, fogColor: '#4c6ca6', fogTowardSun: '#9c6034', fogDensity: .0036, exposure: .88, bloom: .06 });
day('evening', { sky: 'sunset', sun: '#ff9a5e', sunPower: 3.6, sunHeight: 10, sunSide: -64, skyPower: .52, fill: '#8ea4e0', fillPower: .5, fogColor: '#43508e', fogTowardSun: '#b0502c', fogDensity: .0042, zenith: '#26337c', exposure: 1, bloom: .1, stars: .15 });
day('dusk', { sky: 'sunset', sun: '#ff8a62', sunPower: 2.4, sunHeight: 7, sunSide: -58, skyPower: .5, fill: '#7288cc', fillPower: .6, fogColor: '#2c3a72', fogTowardSun: '#8a4438', fogDensity: .006, zenith: '#161f58', exposure: 1.1, bloom: .2, stars: .7, lantern: 1.6 });

addMaterial('gardenstone', () => snowy(surface('basalt', { scale: .3, color: new THREE.Color(.78, .84, .96), bump: 1.3, top: 'snow', lo: .92, hi: 1.12, topK: .9 }), { where: 'gTop', glitter: .8 }));
addMaterial('curbstone', () => surface('basalt', { scale: .6, color: new THREE.Color(.62, .68, .8), bump: .8 })); addMaterial('hillstream', () => water({ color: 0x2c6474, deep: 0x0c2c3c, flow: [.5, 0], foam: .55, alpha: .92 })); addMaterial('strawrope', () => surface('cloth', { scale: 2.2, color: 0xb8935a, bump: 1.4 })); addMaterial('hearthdoor', () => new THREE.ShaderMaterial({ fog: false, uniforms: { t: AIR.aTime }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: HEARTH }));

// what one sees of his room from outside: the fire low on the right, the back wall that it lights, a shelf, and the dark under the roof
const HEARTH = `uniform float t; varying vec2 u; void main(){ vec2 p=u*vec2(1.0,1.3); float f=.86+.09*sin(t*7.3)+.05*sin(t*17.1+1.3), d=length((p-vec2(.74,.2))*vec2(1.0,1.15)); vec3 c=vec3(.035,.016,.012)+vec3(.62,.2,.045)*exp(-d*3.1)*f+vec3(2.6,1.05,.22)*smoothstep(.13,.02,length((p-vec2(.76,.13))*vec2(1.0,.8)))*f; float w=smoothstep(.31,.33,u.y); c*=mix(.62,1.0,w); float s=step(abs(u.y-.62),.012)*step(.08,u.x)*step(u.x,.52); c*=1.0-.75*s; for(int i=0;i<4;i++){ float x=.14+float(i)*.105, h=.045+.02*fract(float(i)*.37+.2); c*=1.0-.7*step(abs(u.x-x),.028)*step(.632,u.y)*step(u.y,.632+h); } c*=smoothstep(0.0,.14,u.x)*smoothstep(1.0,.9,u.x)*(1.0-.75*smoothstep(.55,1.0,u.y)); gl_FragColor=vec4(c,1.0); }`;

// snow with a sheet laid over it
function bed(tex, q, W) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), u = { qS: { value: tex }, qC: { value: new THREE.Vector4(q.x, q.z, W, 0) }, qT: { value: 0 } }; m.userData.u = u; patch(m, worldSpace, 'ws'); snowy(m, { bump: .28, key: 'bed' });
  patch(m, (s) => {
    Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>
uniform sampler2D qS; uniform vec4 qC; uniform float qT; vec3 qH; vec2 qG; float qK;
void sheet(){ vec2 p=(vWP.xz-qC.xy)/(2.0*qC.z)+.5; float e=1.25/${SIZE}.0; qH=texture2D(qS,p).rgb; qG=vec2(texture2D(qS,p+vec2(e,0.0)).r-texture2D(qS,p-vec2(e,0.0)).r,texture2D(qS,p+vec2(0.0,e)).r-texture2D(qS,p-vec2(0.0,e)).r); float n=mn(vWP.xz*.35+qT*.2)*.6+mn(vWP.xz*1.4)*.25+(p.x*.5+p.y*.2); qK=1.0-smoothstep(n-.12,n+.12,qC.w*1.6-.1); }`)
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nsheet(); { float d=(qH.r-.5)*qK; diffuseColor.rgb*=mix(vec3(1.0),vec3(.60,.70,.88),clamp(-d*2.4,0.0,1.0)); diffuseColor.rgb*=1.0+max(d,0.0)*.22; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.0,.80,.52),qH.b*qK); }')
      .replace('#include <lights_physical_fragment>', 'normal=normalize(normal-(viewMatrix*vec4(vec3(qG.x,0.0,qG.y)*2.9*qK,0.0)).xyz);\n#include <lights_physical_fragment>');
  }, 'gardenbed'); return m;
}
// the sheet itself. Everything on it is drawn again whenever something has changed, a few times a second at most
class Sheet {
  constructor(k, c, q, i) {
    this.k = k; this.c = c; this.q = q; this.i = i; this.W = q.r + 1; const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; this.x = cv.getContext('2d'); this.t = new THREE.CanvasTexture(cv); this.t.flipY = false; this.t.colorSpace = THREE.NoColorSpace; this.t.anisotropy = 8; this.s = SIZE / (2 * this.W); this.key = ''; this.feet = []; this.free = []; this.wait = 0; this.cv = cv;
  }
  X(x) { return (x - this.q.x + this.W) * this.s; } Z(z) { return (z - this.q.z + this.W) * this.s; }
  // tines along a row of points [x, z]
  comb(P, wide, a = 1, closed = false) {
    const g = this.x, n = P.length; if (n < 2) return; const N = P.map((_, j) => { const p = P[closed ? (j + n - 1) % n : Math.max(0, j - 1)], q = P[closed ? (j + 1) % n : Math.min(n - 1, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
    const line = (o, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); P.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](this.X(p[0] + N[j][0] * o), this.Z(p[1] + N[j][1] * o))); if (closed) g.closePath(); g.stroke(); }; const gap = wide / TINES, px = gap * this.s;
    g.lineCap = 'butt'; g.lineJoin = 'round'; for (let j = 0; j <= TINES; j++) line((j - TINES / 2) * gap, `rgba(196,0,0,${a})`, px * .55); for (let j = 0; j < TINES; j++) line((j - (TINES - 1) / 2) * gap, `rgba(34,0,0,${a})`, px * .42);
  }
  foot(x, z, yaw, l, w, deep = 60) { const g = this.x; g.save(); g.translate(this.X(x), this.Z(z)); g.rotate(-yaw); g.fillStyle = 'rgba(168,0,0,.8)'; g.beginPath(); g.ellipse(0, 0, w * this.s * 1.35, l * this.s * 1.25, 0, 0, TAU); g.fill(); g.fillStyle = `rgb(${deep},0,0)`; g.beginPath(); g.ellipse(0, 0, w * this.s, l * this.s, 0, 0, TAU); g.fill(); g.restore(); }
  paint(g0) {
    const g = this.x, c = this.c, M = c.rakes, v = g0.s.vars, K = M.state(g0), i = this.i, hint = g0.s.hint ? g0.s.hint.n : 0; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(128,0,0)'; g.fillRect(0, 0, SIZE, SIZE); const rings = M.rings(g0, i); let next = null;
    for (const R of rings) { const s = M.bits(g0, R); if (!K.whole[R.id] && !next) next = R; // what the wind has left of yesterday's
      const run = []; const flush = () => { if (run.length > 1) { g.setLineDash([this.s * .5, this.s * .42]); g.strokeStyle = 'rgba(92,0,0,.55)'; g.lineWidth = this.s * .13; for (const o of [-.4, .4]) { g.beginPath(); run.forEach((p, j) => { g[j ? 'lineTo' : 'moveTo'](this.X(p.x) + o * this.s * p.nx, this.Z(p.z) + o * this.s * p.nz); }); g.stroke(); } g.setLineDash([]); } run.length = 0; }; if (!K.whole[R.id]) { for (let j = 0; j <= R.pts.length; j++) { const p = R.pts[j % R.pts.length]; if (s[j % s.length] === '-') { flush(); continue; } const [tx, tz] = M.tangent(R, j % R.pts.length); run.push({ x: p.x, z: p.z, nx: tz, nz: -tx }); } flush(); } }
    if (next && (hint > 0 || i === 0 && g0.s.t < 90) && v.rake && v.rake.open === i) { const P = next.pts; g.strokeStyle = `rgba(128,0,${hint > 1 ? 210 : 120},.8)`; g.lineWidth = this.s * 1.3; g.lineCap = 'butt'; g.beginPath(); let on = false; P.concat(next.closed ? [P[0]] : []).forEach((p) => { if (!p.need) { on = false; return; } g[on ? 'lineTo' : 'moveTo'](this.X(p.x), this.Z(p.z)); on = true; }); g.stroke(); }
    for (const l of this.free) this.comb(l, 1.4, .5); for (const f of this.feet) if (!f.late) this.foot(f.x, f.z, f.yaw, .42, .24, 78);
    for (const R of rings) { const s = M.bits(g0, R), n = s.length; if (s.indexOf('0') < 0 && s.indexOf('-') < 0) { this.wipe(R.pts.map((p) => [p.x, p.z]), true); this.comb(R.pts.map((p) => [p.x, p.z]), 1.46, 1, true); continue; } let j0 = 0; if (R.closed) while (j0 < n && s[j0] === '1') j0++; let run = []; for (let a = 0; a <= n; a++) { const j = (j0 + a) % n; if (a < n && s[j] === '1') run.push([R.pts[j].x, R.pts[j].z]); else { if (run.length > 1) { this.wipe(run); this.comb(run, 1.46); } run = []; } } }
    if (this.q.prints) { const q = v.prints; this.q.prints.forEach((p, j) => { if (q && q[j] === '0') return; const n = this.q.prints[j + 1] || p, o = this.q.prints[j - 1] || p, a = Math.atan2(n.x - o.x, n.z - o.z), e = j % 2 ? .13 : -.13; this.foot(p.x + Math.cos(a) * e, p.z - Math.sin(a) * e, a, .17, .1, 30); }); }
    if (i === M.gardens.length - 1) for (const l of v.garden || []) { const P = []; for (let j = 0; j < l.length; j += 2) P.push([this.q.x + l[j] / 10, this.q.z + l[j + 1] / 10]); if (P.length > 1) { this.wipe(P); this.comb(P, 1.4); } }
    for (const f of this.feet) if (f.late) this.foot(f.x, f.z, f.yaw, .42, .24, 60); this.t.needsUpdate = true;
  }
  wipe(P, closed) { const g = this.x; g.strokeStyle = 'rgb(128,0,0)'; g.lineWidth = this.s * 1.62; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](this.X(p[0]), this.Z(p[1]))); if (closed) g.closePath(); g.stroke(); }
  dirty() { this.changed = 1; }
  tick(g, dt) { this.wait -= dt; const h = g.s.hint ? g.s.hint.n : 0, o = (g.s.vars.rake || {}).open; if (h !== this.h || o !== this.o || g.s.diff !== this.d) { this.h = h; this.o = o; this.d = g.s.diff; this.changed = 1; } if (this.changed && this.wait <= 0) { this.changed = 0; this.wait = .09; this.paint(g); } }
}
// a round bed; cut(x, z) says where there is none, and where its edge is pulled back to
function round(q, r, cut = null, skip = null) {
  const A = 120, B = 22, P = [], I = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * TAU; let x = q.x + Math.sin(a) * r * j / B, z = q.z + Math.cos(a) * r * j / B; if (cut) x = Math.min(x, cut); P.push(x, q.y + .035, z); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; if (skip && [a, b, a + 1, b + 1].every((n) => skip(P[n * 3], P[n * 3 + 2]))) continue; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const headShape = (w = 1.5) => join([at(block(w, .16, .2, { cut: .035 }), 0, .34, 0), ...Array.from({ length: TINES }, (_, i) => at(tube(.022, .045, .42, 7), (i - (TINES - 1) / 2) * w / TINES, -.02, 0)), cord([[-w * .3, .42, 0], [0, 1.0, .0], [w * .3, .42, 0]], .035, 16, 6)]);

DRESS.quietgarden = (k) => {
  const c = k.c, M = c.rakes, G = M.gardens, w = k.w, r = maker(47), R = (a, b) => a + (b - a) * r(), inAny = (x, z, m) => G.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + m), [A, B, C, S, N, P, E] = G;
  const H = (x, z) => w.height(x, z), sheets = G.map((q, i) => { const t = new Sheet(k, c, q, i), m = bed(t.t, q, t.W), o = mesh(round(q, q.r + .55, i === 1 ? q.x + q.edge : null, i === 3 ? (x, z) => z > q.stream.z0 + .1 && z < q.stream.z1 - .1 : null), m); o.castShadow = false; k.root.add(o); t.u = m.userData.u; t.changed = 1; return t; });

  // ---- round the beds: river stones, open where one walks
  G.forEach((q, i) => { const n = Math.round(TAU * (q.r + .85) / .82), on = G[i + 1], out = on ? Math.atan2(on.x - q.x, on.z - q.z) : 0, from = i ? Math.atan2(G[i - 1].x - q.x, G[i - 1].z - q.z) : PI; for (let j = 0; j < n; j++) { const a = j * TAU / n, x = q.x + Math.sin(a) * (q.r + .85), z = q.z + Math.cos(a) * (q.r + .85), wide = 2.3 / q.r; if (Math.abs(wrap(a - out)) < wide || Math.abs(wrap(a - from)) < wide || i === 1 && x > q.x + q.edge - .3 || i === 3 && z > q.stream.z0 - .3 && z < q.stream.z1 + .3) continue; const s = R(.34, .52); k.put('curbstone', 'curb' + j % 5, () => rockShape(j % 5 + 2, 5), x, q.y + .02, z, [s * 1.1, s * .72, s], a + R(-.3, .3)); } });
  // ---- the stones themselves, each a small mountain with a cap
  G.forEach((q, i) => (q.stones || []).forEach((s, j) => { crag(k, s.x, s.y - .12, s.z, s.r * .94, s.h, s.r * .86, i * 1.3 + j * 2, 'gardenstone', (i + j) % 3); if (s.h > 1.6) crag(k, s.x + s.r * .55, s.y - .1, s.z - s.r * .3, s.r * .5, s.h * .42, s.r * .52, i * 2.1 + j, 'gardenstone', (i + j + 1) % 3); }));
  // the edge of the mountain, in the second garden
  for (let i = 0; i < 26; i++) { const z = B.z + R(-13, 13); crag(k, B.x + B.edge + R(.7, 2.6), B.y - R(2.4, 5), z, R(1, 2), R(1.8, 4), R(1, 2.2), R(0, 6), 'snowcrag', i % 3); } for (let i = 0; i < 9; i++) heap(k, B.x + B.edge + .1, B.y - .22, B.z - 8 + i * 2, .6, .3, 1.5, R(-.2, .2));
  for (let i = 0; i < 30; i++) { const far = i < 20, x = B.x + B.edge + (far ? R(3, 24) : R(16, 30)), z = B.z + (far ? (i % 2 ? 1 : -1) * R(15, 27) : R(-12, 12)); crag(k, x, H(x, z) - 1.5, z, R(2.4, 4.6), R(6, 13), R(2.4, 4.4), R(0, 6), 'snowcrag', i % 3); }
  // the stream, and the flat stone in it
  { const s = S.stream, z = (s.z0 + s.z1) / 2, o = mesh(new THREE.PlaneGeometry(44, s.z1 - s.z0 + 1).rotateX(-PI / 2), k.mat('hillstream'), S.x, S.y - .2, z); o.castShadow = false; k.root.add(o); for (const [zz, e] of [[s.z0 - .06, 1], [s.z1 + .06, -1]]) for (let x = -14; x < 14; x += .62) { const q = R(.28, .5); k.put('curbstone', 'curb' + (Math.round(x * 3) % 5 + 5) % 5, () => rockShape(2, 5), S.x + x, S.y - .1, zz + R(-.08, .08), [q * 1.2, q * .7, q], R(0, 6)); } k.put('curbstone', 'fordstone', () => rockShape(9, 9), S.ford.x, S.y - .2, z, [1.25, .34, 1.35], .3); for (let i = 0; i < 12; i++) { const q = R(.2, .5); k.put('gardenstone', 'instream' + i % 3, () => rockShape(12 + i % 3, 5), S.x + R(-16, 16), S.y - .3, z + R(-.6, .6), [q, q * .8, q], R(0, 6)); } }
  // on the way from each to the next lies a small stone with a rope round it. It means: not yet
  const tied = []; for (let i = 0; i < 6; i++) { const q = G[i], n = G[i + 1], l = Math.hypot(n.x - q.x, n.z - q.z), dx = (n.x - q.x) / l, dz = (n.z - q.z) / l, g = new THREE.Group(); g.add(mesh(k.own('waitstone', () => at(rockShape(6, 8), 0, .3, 0, 0, 0, 0, [.52, .42, .5])), k.mat('curbstone')), mesh(k.own('waitrope', () => join([at(ring(.47, .045, 30, 7), 0, .34, 0, 0, 0, PI / 2, [1, 1, 1.08]), at(ring(.47, .045, 30, 7), 0, .34, 0, PI / 2, 0, PI / 2, [1, 1, 1.05]), at(ball(.1, 10), 0, .8, 0), cord([[0, .8, 0], [.12, .98, .02], [.02, 1.06, 0], [-.1, .95, 0], [0, .8, 0]], .035, 20, 6)])), k.mat('strawrope'))); g.scale.setScalar(1.35); const x = q.x + dx * (q.r + .9), z = q.z + dz * (q.r + .9); g.position.set(x, q.y, z); k.root.add(g); tied.push({ g, x, z, y: q.y, ax: dz, az: -dx, k: 0 }); }

  // ---- his house: one wall against the mountain, a door that he has to stoop for, and a rake
  const hz = -14; k.put('snowstone', 'yetiwall', () => join([at(block(6.4, 7, 1.6, { cut: .1, n: 5 }), 3.9, 0, 0), at(block(4, 7, 1.6, { cut: .1, n: 4 }), -6.4, 0, 0), at(block(5, 2, 1.7, { cut: .1, n: 3 }), -2.2, 5.4, 0)]), 0, H(0, hz) - .3, hz, 1); k.put('oldwood', 'yetilintel', () => join([at(block(4.6, .5, 1.9, { cut: .06 }), -2.1, 4.95, .1), at(block(.45, 5.2, 1.9, { cut: .06 }), -4.2, 0, .1), at(block(.45, 5.2, 1.9, { cut: .06 }), .1, 0, .1)]), 0, H(0, hz) - .3, hz);
  { const o = mesh(new THREE.PlaneGeometry(4, 5.2), k.mat('hearthdoor'), -2.05, H(0, hz) + 2.2, hz - 1.4); o.castShadow = false; k.root.add(o); lamp(k, -2.05, H(0, hz) + 2.6, hz + 1.7, 0xffa050, 15, 12); cageLamp(k, 1.0, H(0, hz) + 4.6, hz + 1.2, 0, 1.3); for (let i = 0; i < 26; i++) { const deep = R(2, 4); crag(k, R(-17, 17), H(0, hz) + R(-1, 3), hz - 2.4 - deep - R(0, 5), R(2, 4.6), R(3, 8), deep, R(0, 6), 'snowcrag', i % 3); }; for (let x = -8; x <= 7; x += 1.7) heap(k, x, H(0, hz) + 6.6, hz, 1.3, .55, 1.1, x); icicles(k, -2, H(0, hz) + 5.1, hz + 1.05, 3.8, .8); icicles(k, 4, H(0, hz) + 6.6, hz + .8, 5, .7); }
  for (const [x, z, s] of [[-7, -11, 1.5], [7.8, -11, 1.9], [9.6, -7, 1.2], [-9, -6, 1.3]]) heap(k, x, H(x, z) - .2, z, s * 1.4, s * .6, s, x);
  // ---- the mountain
  const far = (x, z) => inAny(x, z, 5) || Math.abs(x) < 9 && z < 12 || x > B.x + 3 && Math.abs(z - B.z) < 24; firs(k, { a: 0, b: w.length, per: .5, min: 10, max: 38, tall: [7, 13], seed: 14, fine: 14, skip: far });
  for (let i = 0; i < 70; i++) { const q = G[i % 7], a = R(0, TAU), d = q.r + R(3.4, 9), x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (inAny(x, z, 2.6) || Math.abs(x) < 3.4 && z > E.z || i % 7 === 1 && x > B.x + B.edge) continue; if (i % 3) heap(k, x, H(x, z) - .2, z, R(1, 2.4), R(.4, .9), R(1, 2), R(0, 6)); else crag(k, x, H(x, z) - .4, z, R(.7, 1.7), R(.8, 2.2), R(.7, 1.5), R(0, 6), 'snowcrag', i % 3); }
  { const o = mesh(new THREE.PlaneGeometry(700, 700).rotateX(-PI / 2), k.mat('snow'), 60, -52, 100); o.castShadow = false; k.root.add(o); }
  peaks(k, { from: 95, to: 335, h: 122, base: -46, seed: 6 }); const flakes = motes(k, { kind: 'snow', n: 420, size: 26, color: [.9, .92, 1] });

  // ---- him, and what he holds
  if (!k.models || !k.models.yeti) return; const Y = k.yeti = new Colossus(k.models.yeti, 5.4, 0, 'Idle'); Y.elbow = [4, .34, -3]; k.root.add(Y.root); k.actors = k.actors || {};
  const head = new THREE.Group(), pole = mesh(k.own('bigpole', () => at(tube(.062, .075, 1, 9, 6), 0, 0, 0)), k.mat('oldwood')); head.add(mesh(k.own('bigrake', () => headShape()), k.mat('oldwood'))); k.root.add(head, pole); const tiny = new THREE.Group(); tiny.add(mesh(k.own('tinyrake', () => join([at(headShape(.62), 0, 0, 0, 0, 0, 0, [1, .55, .8]), at(tube(.03, .034, 1.75, 8), 0, .2, 0)])), k.mat('oldwood'))); tiny.visible = false; k.root.add(tiny);
  // somebody asleep in the fifth garden
  const nap = k.models.snowling ? new Body(k.models.snowling, { height: 1.55 }) : null; let lies = ''; if (nap) { nap.root.position.set(N.x, N.y, N.z); nap.root.rotation.y = .7; k.root.add(nap.root); heap(k, N.x, N.y - .12, N.z, 1.15, .22, 1.05); }
  k.hear('raked', () => { const i = (k.G || {}).open ?? 0; sheets[i].changed = 1; }); for (const e of ['crossed', 'scuffed', 'ringdone', 'smoothed', 'drawn', 'printgone', 'napup', 'gardendone', 'nextgarden', 'placed']) k.hear(e, () => { for (const s of sheets) if (Math.abs(s.i - ((k.G || {}).open ?? 0)) < 2) s.changed = 1; });
  const hands = { t: [new THREE.Vector3(), new THREE.Vector3()], r: new THREE.Vector3(), up: 1, yaw: 0 }, last = { x: 0, z: 0, side: 1 }; let stroke = null, swept = false;
  // the pole begins in the back of the head. On the shoulder the two are one straight thing; in the snow the tines point down whatever the pole does
  const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), put = (p, o) => { V.copy(o).sub(p).normalize(); QB.setFromUnitVectors(UP, V); QA.setFromAxisAngle(UP, hands.yaw); QB.multiply(QA); head.position.copy(p); head.quaternion.copy(QA).slerp(QB, hands.stiff ?? hands.up); const a = new THREE.Vector3(0, .4, 0).applyQuaternion(head.quaternion).add(p); V.copy(o).sub(a); const l = V.length(); pole.position.copy(a); pole.quaternion.setFromUnitVectors(UP, V.normalize()); pole.scale.set(1, Math.max(4.7, l + .8), 1); };
  const hx = 2.6, wall = new THREE.Vector3(hx, 0, hz + 2.5), lean = new THREE.Vector3(hx + .2, 4.6, hz + .9);

  k.ticks.push((g, dt) => {
    const s = g.s, v = s.vars, q = v.rake || {}, h = g.leader(), i = s.beat.i, t = s.beat.t, on = s.beat.st === 'on', first = i === 0, end = i === 5 && on; k.G = q; dt = Math.min(dt, .1);
    // the sheets, and the wind that takes them away in the evening, from the far end up to the door
    if (end && !swept) { swept = true; for (const o of sheets) o.changed = 1; }
    sheets.forEach((o, j) => { o.tick(g, dt); o.u.qT.value = s.t; o.u.qC.value.w = end ? smooth(1.6 + (6 - j) * 1.15, 4.4 + (6 - j) * 1.15, t) : 0; });
    tied.forEach((o, j) => { o.k = near(o.k, (v.free || [])[j] ? 1 : 0, Math.min(1, dt * 1.6)); o.g.position.set(o.x + o.ax * 2.7 * o.k, o.y + Math.sin(o.k * PI) * .9, o.z + o.az * 2.7 * o.k); o.g.rotation.y = o.k * 2; });
    // where he is. In the two scenes he has something to do that nobody presses a button for
    let x = h.x, y = h.y, z = h.z, f = h.face, sp = Math.hypot(h.vx, h.vz), take = 1, small = 0, bow = 0, seen = true, look = null;
    if (first) { take = smooth(11.4, 12.6, t); const go = smooth(9, 11, t) * (1 - smooth(13.6, 16.6, t)); x = go * 1.7; z = -9 - go * 2.3; f = go > .02 ? (t < 12.8 ? Math.atan2(hx - x, hz - z) : near(PI, 0, smooth(12.8, 15, t))) : 0; if (t < 9) f = 0; sp = t > 9 && t < 11 || t > 13.6 && t < 16.4 ? 1.5 : 0; }
    if (end) { const door = [-2.05, hz - 2.4]; take = 1 - smooth(12, 13, t); const a = smooth(13.4, 16.2, t), b = smooth(18.6, 21, t), d = smooth(21.6, 22.6, t); x = near(near(1.2, door[0], a), 5.3, b); z = near(near(-9, door[1], a), hz + 3.5, b); seen = !(t > 16.1 && t < 18.7); f = t < 11 ? 0 : t < 13.3 ? near(0, 2.9, smooth(11, 12, t)) : t < 16.4 ? PI + .5 : t < 20.8 ? 1.3 : near(1.3, PI + .25, smooth(20.8, 21.7, t)) * (1 - smooth(24.2, 26, t)); sp = t > 13.4 && t < 16.2 || t > 18.6 && t < 21 ? 2.6 : 0; if (t < 12) x = near(0, 1.2, smooth(10.8, 12, t)); small = t > 18.5 ? 1 - smooth(22.4, 23.2, t) : 0; bow = .5 * d * (1 - smooth(23.4, 24.6, t)) + .35 * smooth(14.8, 15.8, t) * (1 - smooth(19, 20, t)); }
    const ground = first || end ? H(x, z) : y; Y.root.position.set(x, ground, z); Y.root.rotation.y = f; Y.root.visible = seen; Y.root.updateMatrixWorld(true);
    if (sp > .15 && !Y.b.playing('walk')) Y.b.play('Slow_Orc_Walk', { loop: true, legs: 1, speed: .9, fade: .4, out: .5, tag: 'walk' }); else if (sp <= .15 && Y.b.playing('walk')) Y.b.stop('walk');
    // the rake: over his shoulder, or behind him in the snow
    const down = q.down && !first && !end || q.flat; hands.up = near(hands.up, down ? 0 : 1, Math.min(1, dt * 7)); const hd = q.head || [x, z - 2]; Y.local(.9, 4.9, -2.3, V); const hy = (first || end ? 0 : y) + (q.flat ? .16 : .1); hands.r.set(near(hd[0], V.x, hands.up), near(hy, V.y, hands.up), near(hd[1], V.z, hands.up)); const face = Math.atan2(x - hands.r.x, z - hands.r.z); hands.yaw = down && Math.hypot(x - hd[0], z - hd[1]) > .3 ? hands.yaw + wrap(face - hands.yaw) * Math.min(1, dt * 9) : f;
    const R0 = hands.t[0], L0 = hands.t[1]; Y.local(near(.55, .8, hands.up), near(1.95, 3.2, hands.up), near(.35, .9, hands.up), R0); Y.local(near(.2, .62, hands.up), near(2.5, 2.5, hands.up), near(1.0, 1.5, hands.up), L0);
    if (take < 1) { wall.y = H(hx, hz) + .1; W3.set(lean.x, H(hx, hz) + 4.7, lean.z); hands.r.lerpVectors(wall, hands.r.clone(), take); R0.lerpVectors(W3, R0.clone(), take); hands.yaw = near(0, hands.yaw, take); }
    put(hands.r, R0); if (take < 1) { const reach = first ? smooth(9.8, 11.4, t) : smooth(11, 12, t); Y.hand[0].to.copy(wall).lerp(W3, .62); Y.hand[0].want = reach; Y.hand[1].want = 0; } else { Y.hand[0].to.copy(R0); Y.hand[1].to.copy(L0); Y.hand[0].want = 1; Y.hand[1].want = down || hands.up < .5 ? 1 : 0; Y.hand[0].stiff = Y.hand[1].stiff = 14; }
    if (end && take < .01) { Y.hand[0].want = small > .01 ? 1 : 0; Y.hand[1].want = 0; Y.local(.85, 2.3 - bow * 1.4, 1.35, Y.hand[0].to); tiny.visible = t > 18.6; const at0 = Y.hand[0].to, y0 = H(4.2, hz); tiny.position.set(near(4.15, at0.x, small), near(y0 + .12, at0.y - .9, small), near(hz + 1.55, at0.z, small)); tiny.rotation.set(near(-.26, 0, small), 0, 0); } else tiny.visible = false;
    // he looks at what he is about to do; and when somebody needs help, for a long time at the right thing
    const G0 = G[q.open ?? 0]; if (!first && !end && i < 5 && G0) { const n = s.hint ? s.hint.n : 0; if (n > 0 && sp < .3) { const st = G0.ford && !q.whole.s4 ? (Math.sin(s.t * .8) > 0 ? { x: S.ford.x, z: S.ford.z } : S.stones[0]) : G0.nap || (G0.stones || [])[0]; if (st) look = W3.set(st.x, G0.y + 1, st.z); } if (v.nap && v.nap.up > 0) look = W3.set(N.x, N.y + 1, N.z); } else if (end && t < 11) look = W3.set(0, -14, 120); Y.b.look = look; Y.wBow = bow + (down ? .24 : 0); if (Y.b.idle) Y.b.idle.timeScale = .7; Y.update(dt, Y.hand[0].stiff);
    // his feet, on beds that he has not raked
    const j = M.at(h.x, h.z, .3); if (!first && !end && j >= 0) { const d = Math.hypot(h.x - last.x, h.z - last.z); if (d > 1.15) { last.x = h.x; last.z = h.z; last.side = -last.side; const o = sheets[j], a = { x: h.x + Math.cos(h.face) * .3 * last.side, z: h.z - Math.sin(h.face) * .3 * last.side, yaw: h.face, late: 0 }; o.feet.push(a); if (o.feet.length > 70) o.feet.shift(); o.changed = 1; } if (q.down && sp > .2) { if (!stroke || stroke.o !== j) { stroke = { o: j, l: [] }; if (j < 6) { sheets[j].free.push(stroke.l); if (sheets[j].free.length > 14) sheets[j].free.shift(); } } const l = stroke.l, e = l[l.length - 1]; if (!e || Math.hypot(e[0] - hd[0], e[1] - hd[1]) > .3) { l.push([hd[0], hd[1]]); if (l.length > 260) l.shift(); } if (k.fx && Math.random() < dt * 9) k.fx.frost(hd[0], y + .15, hd[1], .25); } else if (!q.down) stroke = null; }
    if (nap) { const n = v.nap || {}, want = n.up > 0 ? 'up' : 'zz'; nap.root.visible = Math.abs(h.z - N.z) < 70 || first || end; if (want !== lies) { lies = want; if (want === 'up') { nap.stop('zz'); nap.play('Wake_Up_and_Look_Up', { hold: true, legs: 1, fade: .3, tag: 'up' }); } else { nap.stop('up'); nap.play('Sleep_Normally', { loop: true, legs: 1, speed: .6, fade: .6, tag: 'zz' }); } } nap.root.position.x = N.x + (n.w > .5 && !(n.up > 0) ? .03 * Math.sin(s.t * 21) * (n.w - .5) : 0); if (nap.root.visible) nap.update(dt, {}); }
    if (flakes && flakes.visible !== undefined) flakes.visible = true;
  });
};
