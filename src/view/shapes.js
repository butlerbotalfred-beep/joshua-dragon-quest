// Simple solids with worn edges, put together into larger things. Each returns one geometry that knows its own size.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2 } from '../core/math.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a block with cut corners; wob makes it look made by hand. y goes from 0 to h
// the same thing for far away: while it is being made, no block has its edges cut
let plain = false;
export const plainly = (make) => { plain = true; try { return make(); } finally { plain = false; } };
export function block(w, h, d, { cut = .04, wob = .012, seed = 1, n = 2 } = {}) {
  if (plain) { const g = new THREE.BoxGeometry(w, h, d); g.deleteAttribute('uv'); g.translate(0, h / 2, 0); return g; }
  const c = Math.min(cut, w * .45, h * .45, d * .45), g = new THREE.BoxGeometry(w - 2 * c, h - 2 * c, d - 2 * c, n, n, n), p = g.attributes.position, nn = g.attributes.normal, P = [], N = [], I = [];
  // six pushed-out faces, joined by slanted edges
  const X = w / 2, Y = h / 2, Z = d / 2, x = X - c, y = Y - c, z = Z - c; const quad = (a, b, e, f) => { const k = P.length / 3, u = V(...b).sub(V(...a)), v = V(...e).sub(V(...a)), q = u.cross(v).normalize(); for (const t of [a, b, e, f]) { P.push(...t); N.push(q.x, q.y, q.z); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }; const tri = (a, b, e) => { const k = P.length / 3, q = V(...b).sub(V(...a)).cross(V(...e).sub(V(...a))).normalize(); for (const t of [a, b, e]) { P.push(...t); N.push(q.x, q.y, q.z); } I.push(k, k + 1, k + 2); };
  quad([-x, -y, Z], [x, -y, Z], [x, y, Z], [-x, y, Z]); quad([x, -y, -Z], [-x, -y, -Z], [-x, y, -Z], [x, y, -Z]); quad([X, -y, z], [X, -y, -z], [X, y, -z], [X, y, z]); quad([-X, -y, -z], [-X, -y, z], [-X, y, z], [-X, y, -z]); quad([-x, Y, z], [x, Y, z], [x, Y, -z], [-x, Y, -z]); quad([-x, -Y, -z], [x, -Y, -z], [x, -Y, z], [-x, -Y, z]);
  for (const a of [1, -1]) for (const b of [1, -1]) { const f = (l) => (a * b > 0 ? l : l.reverse()); quad(...f([[a * X, -y, b * z], [a * X, y, b * z], [a * x, y, b * Z], [a * x, -y, b * Z]])); quad(...f([[-x, a * y, b * Z], [-x, a * Y, b * z], [x, a * Y, b * z], [x, a * y, b * Z]].reverse())); quad(...f([[b * x, a * Y, -z], [b * x, a * Y, z], [b * X, a * y, z], [b * X, a * y, -z]])); for (const e of [1, -1]) { const t = [[a * X, b * y, e * z], [a * x, b * Y, e * z], [a * x, b * y, e * Z]]; tri(...(a * b * e > 0 ? t : t.reverse())); } }
  for (let i = 0; i < P.length; i += 3) { const k = wob * Math.min(1, Math.min(w, h, d) * 2); P[i] += k * noise2(P[i + 1] * 1.3 + seed, P[i + 2] * 1.3 + seed * 3, 3) * 2; P[i + 1] += h / 2 + k * noise2(P[i] * 1.1 + seed * 2, P[i + 2] * 1.1, 5) * 2; P[i + 2] += k * noise2(P[i] * 1.3 + seed, P[i + 1] * 1.3, 7) * 2; }
  g.dispose(); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setIndex(I); return o;
}
export const tube = (r0, r1, h, seg = 14, rows = 1, open = false) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg, rows, open); g.translate(0, h / 2, 0); g.deleteAttribute('uv'); return g; };
export const ball = (r, d = 14) => { const g = new THREE.SphereGeometry(r, d, Math.ceil(d * .7)); g.deleteAttribute('uv'); return g; };
export const ring = (R, r, a = 28, b = 8) => { const g = new THREE.TorusGeometry(R, r, b, a); g.deleteAttribute('uv'); return g; };
// a rope, root or thread along points
export function cord(pts, r = .03, seg = 0, sides = 6, thin = null) { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n = seg || pts.length * 4, g = new THREE.TubeGeometry(c, n, r, sides, false); if (thin) { const p = g.attributes.position, q = V(0, 0, 0); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = thin(i / n); for (let j = 0; j <= sides; j++) { const a = i * (sides + 1) + j; p.setXYZ(a, q.x + (p.getX(a) - q.x) * k, q.y + (p.getY(a) - q.y) * k, q.z + (p.getZ(a) - q.z) * k); } } } g.deleteAttribute('uv'); return g; }
export function lathe(points, seg = 24) { const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.deleteAttribute('uv'); return g; }
export function plate(points, depth) { const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); g.deleteAttribute('uv'); return g; }
const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
export const at = (g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => { M.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s)); return g.applyMatrix4(M); };
export function join(list) { const uv = list.every((g) => g.userData.grain), l = list.map((g) => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', uv ? 'uv' : ''].includes(a)) g.deleteAttribute(a); return g.index ? g.toNonIndexed() : g; }); const g = mergeGeometries(l); g.userData.grain = uv; g.computeBoundingSphere(); return g; }
export const weld = (g) => { const q = mergeVertices(g, 1e-3); return q; };
// a six-sided spike of the Binding: from the ground, leaning, with a cut point
export function spike(h, r, lean = 0, turn = 0, seed = 1) { const g = new THREE.CylinderGeometry(r * .72, r, h * .74, 6, 1, true), t = new THREE.ConeGeometry(r * .72, h * .26, 6, 1, true); g.translate(0, h * .37, 0); t.translate(0, h * .87, 0); const o = join([g, t]), p = o.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > h * .9) { p.setX(i, p.getX(i) + r * .3 * Math.sin(seed * 9)); p.setZ(i, p.getZ(i) + r * .3 * Math.cos(seed * 7)); } o.computeVertexNormals(); return at(o, 0, 0, 0, turn, lean, 0); }
