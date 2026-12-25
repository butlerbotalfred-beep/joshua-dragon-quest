// Round spiders: whoever would rather not meet eight legs meets a ball of wool with two large eyes instead. It takes the place of the
// tickler's figure wherever that is used, so it is caught, cracked, chilled and set free like the other one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const TUFTS = 620, R = .5; // tall 1, as every figure is measured
const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const plain = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; };
let made = null;
export function fluff() {
  if (made) return made; const parts = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), m = new THREE.Matrix4(), s = new THREE.Vector3(), at = new THREE.Vector3();
  parts.push(plain(paint(new THREE.SphereGeometry(R * .74, 26, 18).translate(0, R, 0), () => [.20, .13, .30])));
  for (let i = 0; i < TUFTS; i++) { // tufts all round, evenly, each a little different, bent down by their own weight
    const y = 1 - 2 * (i + .5) / TUFTS, a = i * 2.399963, r = Math.sqrt(1 - y * y), e = (Math.sin(i * 12.9898) * 43758.5453) % 1; n.set(Math.cos(a) * r, y, Math.sin(a) * r); if (n.z > .72 && Math.abs(n.y - .12) < .42) continue; const l = R * (.36 + .14 * Math.abs(e)); at.copy(n).multiplyScalar(R * .66).add(new THREE.Vector3(0, R, 0)); n.y -= .28; n.x += e * .3; n.normalize(); q.setFromUnitVectors(up, n);
    parts.push(plain(paint(new THREE.ConeGeometry(R * .075, l, 5, 2).translate(0, l / 2, 0), (x, h) => { const k = h / l; return [.24 + .5 * k, .15 + .42 * k, .36 + .5 * k]; }).applyMatrix4(m.compose(at, q, s.set(1, 1, 1)))));
  }
  for (const x of [-1, 1]) { parts.push(plain(paint(new THREE.SphereGeometry(R * .27, 20, 14).translate(x * R * .29, R * 1.16, R * .66), () => [.95, .93, .88]))); parts.push(plain(paint(new THREE.SphereGeometry(R * .155, 16, 12).translate(x * R * .25, R * 1.17, R * .83), () => [.03, .02, .05]))); parts.push(plain(paint(new THREE.SphereGeometry(R * .045, 8, 6).translate(x * R * .25 + R * .05, R * 1.25, R * .965), () => [1, 1, 1]))); parts.push(plain(paint(new THREE.SphereGeometry(R * .17, 14, 10).scale(1, .55, 1.2).translate(x * R * .34, R * .1, R * .34), () => [.30, .20, .42]))); }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 }), scene = new THREE.Group(); scene.add(new THREE.Mesh(mergeGeometries(parts), mat)); scene.updateMatrixWorld(true);
  return (made = { name: 'tickler', scene, mat, tall: 1, low: 0, wide: 1, skinned: false, hips: null, hipK: 1, clips: {}, rest: {}, split: new Map() });
}
