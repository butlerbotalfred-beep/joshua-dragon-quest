// The ground one can see, cut into squares so that what is behind you is not drawn. Finer near the way than far from it.
import * as THREE from 'three';
import { groundMaterial } from './surface.js';
import { noise2 } from '../core/math.js';
const SIDE = 80;                                    // with half meters a square is 40 m; a world that is only flown over has larger cells
export function buildGround(world, look) { const CELL = world.cell;
  const g = new THREE.Group(), { nx, nz, H, over } = world, mat = groundMaterial(look), h = (c, r) => H[Math.min(nz - 1, Math.max(0, r)) * nx + Math.min(nx - 1, Math.max(0, c))], open = look.bare || 1e9, sink = look.sink; g.name = 'ground';
  // where the way runs over nothing, nothing is drawn under it
  const hid = world.hide && ((c, r) => world.hide(world.route[world.near_[r * nx + c]].d, world.x0 + c * CELL, world.z0 + r * CELL));
  for (let r0 = 0; r0 < nz - 1; r0 += SIDE) for (let c0 = 0; c0 < nx - 1; c0 += SIDE) {
    const c1 = Math.min(nx - 1, c0 + SIDE), r1 = Math.min(nz - 1, r0 + SIDE); let near = 1e9; for (let r = r0; r <= r1; r += 6) for (let c = c0; c <= c1; c += 6) near = Math.min(near, over[r * nx + c]); if (near > open) continue;
    const st = near < 9 ? 1 : near < 22 ? 2 : 4, C = [], R = []; for (let c = c0; c < c1; c += st) C.push(c); C.push(c1); for (let r = r0; r < r1; r += st) R.push(r); R.push(r1);
    const nc = C.length, nr = R.length, skirt = 2 * (nc + nr), pos = new Float32Array((nc * nr + skirt) * 3), nor = new Float32Array(pos.length), gw = new Float32Array(nc * nr + skirt), gz = new Float32Array(nc * nr + skirt), ix = []; let v = 0; const put = (c, r, drop) => { const x = world.x0 + c * CELL, z = world.z0 + r * CELL, o0 = over[r * nx + c]; let y = h(c, r); if (sink && o0 > .5 && !(world.keep && world.keep(x, z))) y = Math.min(y, world.route[world.near_[r * nx + c]].y + sink); pos[v * 3] = x; pos[v * 3 + 1] = y - drop; pos[v * 3 + 2] = z; const lo = sink && o0 > .9 && y < h(c, r) - .3, a = lo ? 0 : h(c - 1, r) - h(c + 1, r), b = lo ? 0 : h(c, r - 1) - h(c, r + 1), l = Math.hypot(a, 2 * CELL, b); nor[v * 3] = a / l; nor[v * 3 + 1] = 2 * CELL / l; nor[v * 3 + 2] = b / l; const o = over[r * nx + c]; const W = world.route[world.near_[r * nx + c]].w, mid = W + o; let g0 = (o + .5 + noise2(x * .8, z * .8, 5) * .8) / 1.9; if (look.trail) g0 = (mid - look.trail + noise2(x * .5, z * .5, 7) * 1.1) / 1.5; else if (o < 0 && W > 3.4 && look.patches !== 0) g0 = Math.max(g0, Math.min(1, Math.max(0, (mid - 2) / 2.4)) * Math.min(.9, Math.max(0, (noise2(x * .21 + 3, z * .21, 9) + .35 * noise2(x * .7, z * .7, 4) + .08) * 2.2))); gw[v] = Math.min(1, Math.max(0, g0)); if (look.then) { const d = world.route[world.near_[r * nx + c]].d - look.then.at; gz[v] = Math.min(1, Math.max(0, d / 16 + .5)); } return v++; };
    for (const r of R) for (const c of C) put(c, r, 0);
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < nc - 1; i++) { const a = j * nc + i, b = a + 1, c = a + nc, d = c + 1; if (hid && (hid(C[i], R[j]) || hid(C[i + 1], R[j + 1]))) continue; ix.push(a, c, b, b, c, d); }
    const fine = ix.length;
    // skirts hide the seams between fine and coarse squares
    const rim = (list) => { let prev = -1, top = -1; for (const [c, r, i] of list) { if (hid && hid(c, r)) { prev = -1; continue; } const q = put(c, r, .9); if (prev >= 0) ix.push(top, prev, i, i, prev, q, top, i, prev, i, q, prev); prev = q; top = i; } };
    rim(C.map((c, i) => [c, R[0], i])); rim(C.map((c, i) => [c, R[nr - 1], (nr - 1) * nc + i])); rim(R.map((r, j) => [C[0], r, j * nc])); rim(R.map((r, j) => [C[nc - 1], r, j * nc + nc - 1]));
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, v * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, v * 3), 3)); q.setAttribute('gw', new THREE.BufferAttribute(gw.slice(0, v), 1)); q.setAttribute('gz', new THREE.BufferAttribute(gz.slice(0, v), 1)); if (!ix.length) continue; q.setIndex(ix); q.computeBoundingSphere(); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; m.castShadow = near < 12 && st === 1 && !!look.shade; m.matrixAutoUpdate = false; g.add(m);
    if (st < 4 && fine > 6000) m.userData.far = far(q, ix, fine, nc, nr);
  }
  // a square that is some way off is drawn with a quarter of its corners
  const V = new THREE.Vector3(); for (const m of g.children) if (m.userData.far) { m.userData.fine = m.geometry; m.userData.box = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox); }
  g.userData.near = (eye, reach) => { for (const m of g.children) { const u = m.userData; if (!u.far) continue; const d = u.box.clampPoint(eye, V).distanceTo(eye); m.geometry = d > reach + (m.geometry === u.far ? 0 : 3) ? u.far : u.fine; } };
  return g;
}
// the same corners with every second one left out, except along the edge of a hole
function far(q, ix, fine, nc, nr) {
  const there = new Uint8Array(nc * nr), out = []; for (let i = 0; i < fine; i += 6) there[ix[i]] = 1;
  for (let j = 0; j < nr - 1; j += 2) for (let i = 0; i < nc - 1; i += 2) {
    const i1 = Math.min(nc - 1, i + 2), j1 = Math.min(nr - 1, j + 2); let whole = true; for (let b = j; b < j1; b++) for (let a = i; a < i1; a++) if (!there[b * nc + a]) whole = false;
    if (whole) { const a = j * nc + i, b = j * nc + i1, c = j1 * nc + i, d = j1 * nc + i1; out.push(a, c, b, b, c, d); } else for (let b = j; b < j1; b++) for (let a = i; a < i1; a++) if (there[b * nc + a]) { const k = b * nc + a; out.push(k, k + nc, k + 1, k + 1, k + nc, k + nc + 1); }
  }
  for (let i = fine; i < ix.length; i++) out.push(ix[i]); const f = new THREE.BufferGeometry(); for (const n in q.attributes) f.setAttribute(n, q.attributes[n]); f.setIndex(out); f.boundingSphere = q.boundingSphere; return f;
}
