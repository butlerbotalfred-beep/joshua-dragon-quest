// What one sees from the last wall of the first chapter: the valley where they live. A town round the foot of a hill, a river,
// fields, woods, and the same castle whose gate somebody very large will knock at, many chapters later.
import * as THREE from 'three';
import { DRESS } from './kit.js';
import { surface } from './surface.js';
import { gateFront, homeTower, homeWall } from './homecastle.js';
import { block, join, at } from './shapes.js';
import { mergeNormals } from './scatter.js';
import { maker } from '../core/rng.js';
import { fbm2, noise2 } from '../core/math.js';
const V = new THREE.Vector3(), D = new THREE.Object3D(), C = new THREE.Color(), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const FAR = 245, SIDE = -20;                                     // where the castle stands: how far out, how far across
const river = (u) => 34 + 46 * Math.sin(u * .013 + .4) + 14 * Math.sin(u * .031);     // across the valley, before the town
const riverU = (v) => 132 + 16 * Math.sin(v * .017 + 1) + 7 * Math.sin(v * .041);
// how high the valley is, u metres out from the wall and v metres across
function rise(u, v) {
  const a = Math.hypot(u - FAR - 20, (v - SIDE) * .9), hill = 17 * (1 - smooth(46, 120, a)), roll = 7 * fbm2(u * .012, v * .012, 5, 3) + 2 * fbm2(u * .05, v * .05, 8, 2) * (1 - smooth(60, 40, a));
  const wall = 74 * smooth(300, 620, Math.hypot(u * .92 - 60, v)) * (.62 + .9 * (fbm2(u * .006, v * .006, 2, 4) + .3)), bed = Math.abs(u - riverU(v)); return roll * smooth(40, 80, a) + hill + wall - 3.2 * (1 - smooth(5, 15, bed));
}
// fields: crooked patches, each with a color of its own, and a hedge along some of their edges
const PATCH = 38, FIELD = [[.23, .42, .30], [.26, .4, .24], [.15, .5, .42], [.21, .45, .34], [.13, .55, .47], [.28, .38, .22], [.24, .5, .27]];
function patch(u, v) {
  const x = u / PATCH + .5 * noise2(u * .02, v * .02, 3), y = v / PATCH + .5 * noise2(u * .02 + 9, v * .02, 4), i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) { const n = (i + p) * 73 + (j + q) * 151, ox = i + p + .5 + .36 * Math.sin(n * 1.7), oy = j + q + .5 + .36 * Math.sin(n * 2.9), d = Math.hypot(x - ox, y - oy); if (d < a) { b = a; a = d; id = n; } else if (d < b) b = d; }
  return { id: Math.abs(id), edge: b - a };
}
const wooded = (u, v) => fbm2(u * .011 + 7, v * .011, 12, 3) + .5 * smooth(230, 420, Math.hypot(u - 60, v));
DRESS.valley = (k, o) => {
  const e = k.w.at(k.w.length), s = Math.sin(e.yaw), c = Math.cos(e.yaw), Y = e.y + (o.up ?? -27), at_ = (u, v) => [e.x + s * u + c * v, e.z + c * u - s * v], put = (m) => { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; k.root.add(m); return m; }, r = maker(21);
  // the land
  const N = 150, M = 150, P = [], K = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const u = 14 + 700 * Math.pow(i / N, 1.7), t = j / M * 2 - 1, v = Math.sign(t) * Math.pow(Math.abs(t), 1.35) * 640, [x, z] = at_(u, v), near = 1 - smooth(16, 60, u); P.push(x, Y + rise(u, v) - near * 9, z);
    const q = patch(u, v), f = FIELD[q.id % FIELD.length], w = smooth(.06, .2, wooded(u, v)), town = 1 - smooth(70, 110, Math.hypot(u - FAR + 24, v - SIDE)); C.setHSL(f[0], f[1], f[2]); if (q.edge < .07) C.multiplyScalar(.62); C.lerp(new THREE.Color(.05, .13, .05), w * .85); C.lerp(new THREE.Color(.30, .27, .17), town * .5); if (Math.abs(u - riverU(v)) < 9) C.lerp(new THREE.Color(.42, .36, .24), .6);
    K.push(C.r * 2.4, C.g * 2.4, C.b * 2.4); if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeVertexNormals(); const land = surface('meadow', { scale: .035 }); land.vertexColors = true; land.side = THREE.DoubleSide; put(new THREE.Mesh(G, land));
  // the river, with the sky in it, and a bridge where the road goes over
  { const p = [], x = []; for (let j = 0; j <= 160; j++) { const v = -420 + j * 5.25, u = riverU(v); for (const q of [-1, 1]) { const [a, b] = at_(u + q * 9, v); p.push(a, Y + 5 * fbm2(u * .012, v * .012, 5, 3) - 1.1, b); } if (j < 160) { const i = j * 2; x.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); put(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9cc6e8, roughness: .12, metalness: .55, side: THREE.DoubleSide }))); }
  // woods, hedges and single trees: round crowns and a few pointed ones
  const crown = (n, f) => { const g = new THREE.IcosahedronGeometry(1, n), a = g.attributes.position; for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(a, i); const m = 1 + .34 * noise2(V.x * 2.1 + 4, V.z * 2.1 + V.y * 1.7, 6); f(V.multiplyScalar(m)); a.setXYZ(i, V.x, V.y, V.z); } g.computeVertexNormals(); return mergeNormals(g); };
  // those nearest to the wall have real leaves
  const near = (u, v, h, t) => { const [x, z] = at_(u, v), y = Y + rise(u, v), hue = [.19, .27]; if (t) for (let i = 0; i < 5; i++) k.garden.blob(x, y + h * (.5 + i * .5), z, h * (.5 - i * .075), 26, h * .3, { hue, light: [.26, .4], d: k.w.length }); else for (let i = 0; i < 3; i++) k.garden.blob(x + Math.sin(i * 2.1 + v) * h * .45, y + h * (.75 + .2 * i), z + Math.cos(i * 2.1 + v) * h * .45, h * .62, 30, h * .34, { hue, d: k.w.length }); };
  const trees = [[], []], tree = (u, v, h, t) => (u < 88 && Math.abs(v) < 95 ? near(u, v, h, t) : trees[t].push([u, v, h])); for (let i = 0; i < 5200; i++) { const u = 44 + 460 * Math.pow(r(), .8), v = (r() * 2 - 1) * (70 + u * .9), w = wooded(u, v), a = Math.hypot(u - FAR - 8, v - SIDE), q = patch(u, v), wet = Math.abs(u - riverU(v)); if (a < 82 || wet < 11) continue; if (w > .1 || q.edge < .05 && r() < .8 || wet < 20 && r() < .4 || r() < .012) tree(u, v, (w > .1 ? 4.2 : 3) * (.7 + r() * .7), r() < .13 ? 1 : 0); }
  const leaves = surface('moss', { scale: .55, color: 0xffffff, bump: 1.4 }); trees.forEach((l, t) => { const m = new THREE.InstancedMesh(crown(1, t ? (p) => { p.x *= .42; p.z *= .42; p.y *= 1.9; } : (p) => { p.y *= .86; }), leaves, l.length); l.forEach(([u, v, h], i) => { const [x, z] = at_(u, v); D.position.set(x, Y + rise(u, v) + h * (t ? 1.2 : .62), z); D.rotation.set(0, r() * 6.3, 0); D.scale.set(h, h * (.85 + r() * .3), h); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, C.setHSL(.19 + r() * .1, .3 + r() * .2, (t ? .34 : .46) + r() * .26)); }); put(m); });
  // the town: small houses with steep roofs, all round the foot of the hill, thicker toward the gate
  const body = join([block(6, 4.2, 4.4, { cut: .08 }), at(block(1, 3.2, 1, { cut: .05 }), 1.9, 5, .6)]), roof = (() => { const g = new THREE.BufferGeometry(), w = 3.5, d = 2.8, h = 3.6; g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, d, w, 0, d, w, h, 0, -w, 0, d, w, h, 0, -w, h, 0, w, 0, -d, -w, 0, -d, -w, h, 0, w, 0, -d, -w, h, 0, w, h, 0, -w, 0, -d, -w, 0, d, -w, h, 0, w, 0, d, w, 0, -d, w, h, 0], 3)); g.translate(0, 4, 0); g.computeVertexNormals(); return g; })();
  const H = []; for (let i = 0; i < 900 && H.length < 130; i++) { const a = Math.PI + (r() * 2 - 1) * 2.1, d = 62 + 44 * Math.pow(r(), 1.3), u = FAR + 10 + Math.cos(a) * d, v = SIDE + Math.sin(a) * d * 1.25; if (Math.abs(v - SIDE) < 6 || Math.abs(u - riverU(v)) < 13 || H.some((h) => Math.hypot(h[0] - u, h[1] - v) < 7.2)) continue; H.push([u, v, a + (r() - .5) * .5, .8 + r() * .5]); }
  const wall = new THREE.InstancedMesh(body, surface('plaster', { scale: .3 }), H.length), tile = new THREE.InstancedMesh(roof, surface('slate', { scale: .5 }), H.length); H.forEach(([u, v, a, q], i) => { const [x, z] = at_(u, v); D.position.set(x, Y + rise(u, v) - .5, z); D.rotation.set(0, e.yaw + a, 0); D.scale.set(q, q * (.9 + r() * .4), q); D.updateMatrix(); wall.setMatrixAt(i, D.matrix); tile.setMatrixAt(i, D.matrix); wall.setColorAt(i, C.setHSL(.09 + r() * .03, .3 + r() * .2, .72 + r() * .16)); tile.setColorAt(i, r() < .22 ? C.setHSL(.6, .22, .42) : C.setHSL(.03 + r() * .04, .55, .36 + r() * .14)); }); put(wall); put(tile);
  // the castle on its hill
  const [x, z] = at_(FAR, SIDE), y = Y + rise(FAR + 14, SIDE) - .6; gateFront(k, x, y, z, e.yaw, { crowd: 0, keep: 1 }); for (const q of [-1, 1]) { const [a, b] = at_(FAR + 44, SIDE + q * 57); homeWall(k, a, y - 3, b, e.yaw + Math.PI / 2, 84, 13.5); const [f, g] = at_(FAR + 88, SIDE + q * 57); homeTower(k, f, y - 3, g, 4.2, 24, { yaw: e.yaw }); }
  k.put('homeoak', 'fargate', () => block(13.4, 15.6, .5, { cut: .05 }), x + s * .6, y, z + c * .6, 1, e.yaw);
  { const [a, b] = at_(FAR + 16.6, SIDE); k.castle = { x: a, z: b, top: y + 25.6 }; }      // whoever lands does it on the roof over the gate, fifteen metres this side of here
};
