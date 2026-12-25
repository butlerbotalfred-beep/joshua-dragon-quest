// Things that look alike are drawn together. The parts of a chapter are built from single meshes, because
// each may move by itself; but forty links of the same chain need not be forty separate orders to the graphics card.
// After a chapter is built, meshes with the same shape and the same material are listed here. Before each picture
// the visible ones are written into one InstancedMesh, and the single ones step aside (their layers are switched off).
import * as THREE from 'three';
const FEW = 3, BASE = { MeshStandardMaterial: 'standard', MeshPhysicalMaterial: 'physical', MeshBasicMaterial: 'basic', MeshLambertMaterial: 'lambert' };
const S = new THREE.Sphere(), F = new THREE.Frustum(), M = new THREE.Matrix4();
// a material that works out places by itself only fits if it knows about instances
function fits(m) {
  if (Array.isArray(m) || m.transparent || !BASE[m.type]) return false; const src = THREE.ShaderLib[BASE[m.type]].vertexShader, s = { vertexShader: src, fragmentShader: THREE.ShaderLib[BASE[m.type]].fragmentShader, uniforms: {}, defines: {} };
  if (m.userData.patches) { try { for (const p of m.userData.patches) p(s, null); } catch { return false; } } if (s.vertexShader === src) return true;
  const own = s.vertexShader.replace(src, ''); return !/modelMatrix|modelViewMatrix|normalMatrix|gl_Position/.test(own) || own.includes('USE_INSTANCING');
}
export class Gather {
  constructor(root) {
    this.root = root; this.groups = []; this.single = []; root.updateMatrixWorld(true); const by = new Map(), ok = new Map();
    // glass, water and light with two sides are drawn once and not twice
    root.traverse((o) => { for (const m of [o.material].flat()) if (m && m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; });
    root.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || !o.frustumCulled || Array.isArray(o.material) || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (!ok.has(o.material)) ok.set(o.material, fits(o.material)); if (!ok.get(o.material)) { this.single.push(o); return; }
      const k = [o.geometry.uuid, o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); (by.get(k) || by.set(k, []).get(k)).push(o);
    });
    for (const list of by.values()) {
      if (list.length < FEW) { this.single.push(...list); continue; }
      const [a] = list, m = new THREE.InstancedMesh(a.geometry, a.material, list.length); m.name = 'gathered ' + a.name; m.castShadow = a.castShadow; m.receiveShadow = a.receiveShadow; m.renderOrder = a.renderOrder; m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; root.add(m);
      this.groups.push({ m, list, g: a.geometry, mat: a.material, cast: a.castShadow });
    }
  }
  // shown at all? 0 no, 1 yes, 2 it hangs somewhere else by now
  shown(o) { for (let q = o; q; q = q.parent) { if (q === this.root) return 1; if (!q.visible) return 0; } return 2; }
  // on the lighter settings small things throw no shadow of their own
  shade(least) { this.least = least; const set = (o, r) => { if (o.userData.casts === undefined) o.userData.casts = o.castShadow; o.castShadow = o.userData.casts && r >= least; }; for (const o of this.single) { S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); set(o, S.radius); } for (const G of this.groups) { S.copy(G.g.boundingSphere).applyMatrix4(G.list[0].matrixWorld); set(G.m, S.radius); } }
  frame(cam, reach) {
    const least = reach < 100 ? 1.2 : reach < 190 ? .7 : 0; if (least !== (this.least || 0)) this.shade(least);
    this.root.updateMatrixWorld(); cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const e = cam.matrixWorld.elements, x = e[12], y = e[13], z = e[14];
    const small = (o) => { S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); return Math.hypot(S.center.x - x, S.center.y - y, S.center.z - z) - S.radius > S.radius * reach; };
    for (const o of this.single) o.layers.mask = small(o) ? 0 : 1;
    for (const G of this.groups) {
      let n = 0; for (const o of G.list) {
        const w = this.shown(o); if (!w) { o.layers.mask = 0; continue; } if (w === 2 || o.material !== G.mat || o.geometry !== G.g || o.matrixWorld.determinant() < 0) { o.layers.mask = 1; continue; }
        o.layers.mask = 0; if (small(o)) continue; if (!F.intersectsSphere(S) && !(G.cast && Math.hypot(S.center.x - x, S.center.z - z) < 40 + S.radius)) continue; G.m.setMatrixAt(n++, o.matrixWorld);
      }
      G.m.count = n; G.m.visible = n > 0; if (n) { G.m.instanceMatrix.clearUpdateRanges(); G.m.instanceMatrix.addUpdateRange(0, n * 16); G.m.instanceMatrix.needsUpdate = true; }
    }
  }
}
