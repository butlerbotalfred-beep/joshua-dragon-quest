// Makes the finest level of one of the game's own models lighter and leaves everything else as it is.
//   node thin.mjs <in.glb> <out.glb> <triangles> [--error 0.012]
// Runs in the cloud workspace only, beside the same packages as prepare.mjs. Never pointed at originals/.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dequantize, prune, quantize, reorder, simplifyPrimitive, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const [src, out, want, , error = 0.012] = process.argv.slice(2);
if (/originals\//.test(out)) throw new Error('originals are never written');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src), prim = doc.getRoot().listMeshes().find((m) => m.getName() === 'lod0').listPrimitives()[0], count = () => prim.getIndices().getCount() / 3, before = count();
await doc.transform(dequantize(), weld());
simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: +want / before, error: +error, lockBorder: false });
await doc.transform(prune({ keepLeaves: true, keepAttributes: false }), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 13, quantizeWeight: 8 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(out, doc); console.log(before, '->', count());
