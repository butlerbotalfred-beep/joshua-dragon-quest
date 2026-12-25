// Look at any GLB without opening a window: front, side and back, and frames of a movement if it has one.
//   THREE=/path/to/node_modules/three node look.mjs model.glb out.jpg [clip.glb]
// Prints size, triangles, joints, clips and maps, so that a model can be checked by eye and by number.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [model, out, clip] = process.argv.slice(2), THREE = process.env.THREE;
if (!model || !out || !THREE) { console.log('THREE=<folder of three r188> node look.mjs model.glb out.jpg [clip.glb]'); process.exit(1); }
const page = `<!doctype html><style>body{margin:0}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const S=640, L=new GLTFLoader(), g=await L.loadAsync('/model'), c=${clip ? "await L.loadAsync('/clip')" : 'g'}; const clips=c.animations, R2=clips.length?2:1;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(S*3,S*R2); r.toneMapping=T.ACESFilmicToneMapping; document.body.append(r.domElement); r.setScissorTest(true);
const s=new T.Scene(); s.background=new T.Color(0xdfe1e0); s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture; s.environmentIntensity=.75; const d=new T.DirectionalLight(0xffffff,1.6); d.position.set(2,3,4); s.add(d,g.scene);
g.scene.updateMatrixWorld(true); const b=new T.Box3().setFromObject(g.scene,true), z=b.getSize(new T.Vector3()), m=b.getCenter(new T.Vector3()), R=Math.max(z.y,Math.hypot(z.x,z.z))*.56;
const shot=(col,row,dx,dy,dz,wide=1)=>{const o=new T.PerspectiveCamera(18,1,.01,1e4),k=R*wide/Math.tan(Math.PI/20),n=Math.hypot(dx,dy,dz); o.position.set(m.x+dx/n*k,m.y+dy/n*k,m.z+dz/n*k); o.lookAt(m); r.setViewport(col*S,row*S,S,S); r.setScissor(col*S,row*S,S,S); r.render(s,o);};
[[0,.06,1],[1,.08,.25],[0,.06,-1]].forEach((v,i)=>shot(i,R2-1,...v)); const bones=[]; let tri=0; const maps=new Set(); g.scene.traverse(o=>{if(o.isBone)bones.push(o.name); if(o.isMesh){tri+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3; for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap']) if(o.material[k]) maps.add(k+' '+o.material[k].image.width);}});
if(clips.length){const x=new T.AnimationMixer(g.scene), a=clips[0]; x.clipAction(a).play(); [.15,.45,.75].forEach((f,i)=>{x.setTime(a.duration*f); g.scene.updateMatrixWorld(true); shot(i,0,.7,.12,.7,1.15);});}
window.info={size:z.toArray().map(v=>+v.toFixed(2)),triangles:Math.round(tri),joints:bones.length,names:bones.slice(0,60).join(' '),clips:clips.map(a=>a.name+' '+a.duration.toFixed(2)+'s'),maps:[...maps]}; window.done=true;</script>`;
const type = f => ({ '.js': 'text/javascript', '.mjs': 'text/javascript' })[path.extname(f)] || 'application/octet-stream';
const server = http.createServer((q, a) => { const u = q.url.split('?')[0]; if (u === '/') { a.writeHead(200, { 'content-type': 'text/html' }); return a.end(page); } const f = u === '/model' ? model : u === '/clip' ? clip : u.startsWith('/three/') ? path.join(THREE, path.normalize(u.slice(7))) : null; if (!f || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': type(f) }); fs.createReadStream(f).pipe(a); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await browser.newPage({ viewport: { width: 1920, height: 1280 } }); p.on('pageerror', e => { console.log(String(e)); process.exitCode = 1; });
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction('window.done', null, { timeout: 60000 }); console.log(JSON.stringify(await p.evaluate('window.info'), null, 1));
fs.writeFileSync(out, Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', .9))).split(',')[1], 'base64')); await browser.close(); server.close();
