// Everything a chapter can show is drawn once, very small, before the chapter begins.
// Without this the graphics card prepares each kind of surface the first time it is seen, in the middle of a fight:
// on the Mac Studio one such stop lasted 19 seconds in Safari (evidence/perf/mac-studio-1.json).
import * as THREE from 'three';
const KINDS = ['ring', 'arc', 'lane', 'spot', 'rune'];
// v: the view; add: things made now and kept out of sight, so what was prepared for them stays prepared
export async function warm(v, add = [], on = () => {}) {
  const { scene, cam3, screen, fx } = v, r = screen.r, store = v.store || (v.store = new THREE.Group()); if (!store.parent) scene.add(store); for (const o of add) store.add(o);
  // marks on the ground and sweeps of a blade are made and thrown away all the time: one of each stays for good
  if (!v.kept) { v.kept = 1; for (const k of KINDS) fx.ground(k, 0, -90, 0, { r: 1 }); fx.arc(0, -90, 0, 0); for (const j of [...fx.rings, ...fx.arcs]) store.add(j.q); fx.rings.length = fx.arcs.length = 0; }
  const rt = new THREE.WebGLRenderTarget(64, 36, { type: THREE.HalfFloatType }), was = [], ranges = new Map(), sees = [];
  scene.traverse((o) => { was.push([o, o.visible, o.frustumCulled, o.layers.mask, o.count]); if (o.isMesh || o.isPoints || o.isLine) { sees.push(o); o.frustumCulled = false; const g = o.geometry; if (!ranges.has(g)) { ranges.set(g, [g.drawRange.start, g.drawRange.count]); g.setDrawRange(0, 3); } } });
  store.visible = true; const all = () => { for (const [o] of was) if (!o.isLight) { o.visible = true; o.layers.mask = 1; if (o.isInstancedMesh && !o.count) o.count = 1; } }; all();
  // the programs are asked for together, so that the browser can prepare several at a time while the page stays alive
  const old = r.getRenderTarget(); r.setRenderTarget(rt); const wait = r.compileAsync(scene, cam3); r.setRenderTarget(old); restore(); await wait; on(.5);
  // then a real drawing of each: this also sends every shape and picture to the card
  all(); for (const o of sees) { o.frustumCulled = false; o.geometry.setDrawRange(0, 3); } const sh = r.shadowMap, auto = sh.autoUpdate; sh.autoUpdate = true; sh.needsUpdate = true; r.setRenderTarget(rt); r.render(scene, cam3);
  if (screen.focus) { const m = scene.overrideMaterial; scene.overrideMaterial = screen.focus.materialDepth || screen.focus._materialDepth; if (scene.overrideMaterial) r.render(scene, cam3); scene.overrideMaterial = m; }
  r.setRenderTarget(old); sh.autoUpdate = auto; restore(); store.visible = false; rt.dispose(); const f = screen.focus && screen.focus.enabled; if (screen.focus) screen.focus.enabled = true; screen.render(0); if (screen.focus) screen.focus.enabled = f; screen.render(0); on(1); v.programs = r.info.programs.length;
  function restore() { for (const [o, a, c, l, n] of was) { o.visible = a; o.frustumCulled = c; o.layers.mask = l; if (o.isInstancedMesh) o.count = n; } for (const [g, [s, n]] of ranges) g.setDrawRange(s, n); }
}
