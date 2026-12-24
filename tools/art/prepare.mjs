// Makes the game's copy of a model from a raw GLB: levels of detail, small textures, meshopt.
//   node prepare.mjs <raw.glb> <out.glb> [--tris 20000,6000] [--color 2048] [--clips a.glb,b.glb] [--names Walk,Run] [--anims-only]
// Runs in the cloud workspace only. Needs @gltf-transform/{core,extensions,functions}, meshoptimizer and sharp beside it.
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplifyPrimitive, resample, reorder, quantize, copyToDocument } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
sharp.concurrency(1);
const [src, out, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf('--' + n); return i < 0 ? d : (rest[i + 1] ?? true); };
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src), root = doc.getRoot(), scene = root.listScenes()[0];
const animsOnly = rest.includes('--anims-only');

// clips from other files that use the same joint names
const clips = opt('clips', ''), names = opt('names', '').split(',');
if (clips) for (const [i, f] of clips.split(',').entries()) {
  const d = await io.read(f), byName = new Map(root.listNodes().map((n) => [n.getName(), n]));
  for (const a of d.getRoot().listAnimations()) {
    const b = doc.createAnimation(names[i] || a.getName());
    for (const c of a.listChannels()) {
      const node = byName.get(c.getTargetNode()?.getName()); const path = c.getTargetPath();
      if (!node || path === 'scale' || (path === 'translation' && !/hips|root/i.test(node.getName()))) continue;
      const s = c.getSampler(), buf = root.listBuffers()[0];
      const copy = (x) => doc.createAccessor().setArray(x.getArray().slice()).setType(x.getType()).setNormalized(x.getNormalized()).setBuffer(buf);
      const ns = doc.createAnimationSampler().setInput(copy(s.getInput())).setOutput(copy(s.getOutput())).setInterpolation(s.getInterpolation());
      b.addSampler(ns).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(path).setSampler(ns));
    }
  }
}
if (!clips || !rest.includes('--keep')) { /* a raw file's own one-frame pose clip is of no use */
  for (const a of root.listAnimations()) if (Math.max(...a.listSamplers().map((s) => s.getInput().getMax([])[0])) < 0.05) a.dispose();
}

if (!animsOnly) {
  const want = opt('tris', '20000,6000').split(',').map(Number);
  await doc.transform(weld());
  const node = root.listNodes().find((n) => n.getMesh()), mesh = node.getMesh(), prim = mesh.listPrimitives()[0];
  const t = prim.getAttribute('TANGENT'); if (t) prim.setAttribute('TANGENT', null);
  const full = prim.getIndices().getCount() / 3, parent = root.listNodes().find((n) => n.listChildren().includes(node)) || scene;
  want.forEach((n, i) => {
    const p = prim.clone(); if (n < full) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: n / full, error: i ? 0.02 : 0.006, lockBorder: false });
    const m = doc.createMesh('lod' + i).addPrimitive(p);
    parent.addChild(doc.createNode('lod' + i).setMesh(m).setSkin(node.getSkin()));
  });
  node.dispose(); mesh.dispose();
  doc.createExtension(EXTTextureWebP).setRequired(true);
  const color = +opt('color', 2048), mat = root.listMaterials()[0];
  const shrink = async (tex, size, q) => { if (!tex) return; const b = await sharp(tex.getImage()).resize(size, size, { fit: 'fill' }).webp({ quality: q, effort: 4 }).toBuffer(); tex.setImage(b).setMimeType('image/webp').setURI(''); };
  await Promise.all([shrink(mat.getBaseColorTexture(), color, 84), shrink(mat.getNormalTexture(), color / 2, 86), shrink(mat.getMetallicRoughnessTexture(), color / 4, 80)]);
  if (mat.getOcclusionTexture() && mat.getOcclusionTexture() !== mat.getMetallicRoughnessTexture()) mat.setOcclusionTexture(null);
  if (mat.getEmissiveTexture()) { mat.setEmissiveTexture(null); mat.setEmissiveFactor([0, 0, 0]); }
}
await doc.transform(resample({ tolerance: 5e-4 }), dedup(), prune({ keepLeaves: true, keepAttributes: false }), reorder({ encoder: MeshoptEncoder }),
  quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 13, quantizeWeight: 8 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(out, doc);
const tri = root.listMeshes().map((m) => m.getName() + ' ' + m.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0)).join(', ');
console.log(out.split('/').pop(), ((await import('node:fs')).statSync(out).size / 1e6).toFixed(2) + ' MB', tri, 'clips', root.listAnimations().map((a) => a.getName()).join(' '));
