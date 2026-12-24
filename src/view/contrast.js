// High contrast: the place grows quiet and pale, and whoever matters is drawn round with a clear line. The family has a white line, foes a
// thick orange one, and what can be used now a dotted green one, so that they differ by shape as well as by color. Edges to fall
// from get a thin line too.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const NEAR = 16; // metres: things to use are marked up to here
const SHADE = { vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: `uniform sampler2D tDiffuse,tMask,tDepth; uniform vec2 px; uniform float near,far,deep; varying vec2 u;
  float z(vec2 p){ float d=texture2D(tDepth,p).r; return near*far/(far-d*(far-near)); }
  void main(){ vec3 c=texture2D(tDiffuse,u).rgb; vec4 m=texture2D(tMask,u); float me=max(m.r,max(m.g,m.b)); float l=dot(c,vec3(.2126,.7152,.0722)); vec3 quiet=mix(vec3(l),c,.45)*.62+.10; c=mix(quiet,min(c*1.18+.03,1.0),smoothstep(.2,.6,me));
  if(deep>.5){ float a=z(u); if(a<26.0){ float e=0.0; for(int i=0;i<4;i++){ vec2 o=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1); e=max(e,z(u+o*px*1.4)-a); } c=mix(c,vec3(.93,.95,.98),smoothstep(1.6,3.2,e/(1.0+a*.12))*.55); } }
  float f=0.0,h=0.0,p=0.0,dark=0.0; for(int i=0;i<16;i++){ float a=float(i)*.3927; vec2 d=vec2(cos(a),sin(a)); vec3 s=texture2D(tMask,u+d*px*2.6).rgb,t=texture2D(tMask,u+d*px*4.6).rgb,w=texture2D(tMask,u+d*px*6.4).rgb; h=max(h,s.r); f=max(f,max(s.g,t.g)); p=max(p,s.b); dark=max(dark,max(t.r,max(w.g,t.b))); }
  float out_=1.0-smoothstep(.2,.6,me); float dots=step(.4,fract((u.x/px.x+u.y/px.y)/13.0)); c=mix(c,vec3(0.0),dark*out_*.85); c=mix(c,vec3(.35,1.0,.45),p*out_*dots); c=mix(c,vec3(1.0),h*out_); c=mix(c,vec3(1.0,.52,.08),f*out_); gl_FragColor=vec4(c,1.0); }` };
export class Contrast extends Pass {
  constructor(view) { super(); this.v = view; this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true }); this.m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...c), fog: false, toneMapped: false, side: THREE.DoubleSide })); this.mat = new THREE.ShaderMaterial({ ...SHADE, depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: null }, tMask: { value: this.rt.texture }, tDepth: { value: null }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 400 }, deep: { value: 0 } } }); this.q = new FullScreenQuad(this.mat); this.old = new THREE.Color(); this.needsSwap = true; }
  setSize(w, h) { this.w = w; this.h = h; this.rt.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); this.mat.uniforms.px.value.set(h / 720 / w, 1 / 720); }
  // everything that belongs to one kind is drawn once more in one flat color
  flat(r, root, mat) { if (!root || !root.visible) return; const back = []; root.traverse((o) => { if (o.isMesh && o.material) { back.push([o, o.material, o.castShadow]); if (o.material.transparent && !o.isSkinnedMesh || o.renderOrder > 1) { back[back.length - 1][3] = o.layers.mask; o.layers.mask = 0; } o.material = mat; } }); r.render(root, this.v.cam3); for (const [o, m, , l] of back) { o.material = m; if (l !== undefined) o.layers.mask = l; } }
  render(r, write, read) {
    const v = this.v, g = v.g, target = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.enabled; r.getClearColor(this.old); const a = r.getClearAlpha(); r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.autoClear = false; r.shadowMap.enabled = false;
    if (g && v.heroes && v.people.visible) { const s = g.s, me = v.cam3.position; for (const p of v.marked ? v.marked() : []) this.flat(r, p, this.m[2]); for (const [id, f] of v.foes) if (s.foes.some((q) => q.id === id && !q.gone)) this.flat(r, f.b ? f.b.root : f.root, this.m[1]); if (s.boss && v.beasts && v.beasts.big) this.flat(r, v.beasts.big(), this.m[1]); for (const id in v.heroes) if (me.distanceTo(v.heroes[id].b.root.position) > .8) this.flat(r, v.heroes[id].b.root, this.m[0]); }
    r.setClearColor(this.old, a); r.shadowMap.enabled = sh; r.autoClear = auto; r.setRenderTarget(this.renderToScreen ? null : write); const u = this.mat.uniforms, C = v.cam3, ao = v.screen.ao; u.tDiffuse.value = read.texture; u.near.value = C.near; u.far.value = C.far; u.deep.value = ao && ao.beautyRenderTarget && ao.beautyRenderTarget.depthTexture ? 1 : 0; if (u.deep.value) u.tDepth.value = ao.beautyRenderTarget.depthTexture; this.q.render(r); r.setRenderTarget(target);
  }
  dispose() { this.rt.dispose(); this.mat.dispose(); this.q.dispose(); for (const m of this.m) m.dispose(); }
}
export { NEAR };
