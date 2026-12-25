// The renderer and what happens to a picture before it reaches the glass: soft corners, focus, glow, color, grain.
import { coarseShadows } from './people.js';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { N8AOPass } from 'n8ao';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Contrast } from './contrast.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
export const LEVEL = {
  high:   { pixels: 2.1e6, dpr: 2, low: .70, shadow: 2048, reach: 34, ao: 'Medium', aoHalf: true, bloom: true, focus: true, grass: 1, leaves: 1, far: 130, parts: 2000, small: 190, near: 15, land: 45, shade: 1, tris: 0, tex: 1 },
  medium: { pixels: 1.5e6, dpr: 1.5, low: .65, shadow: 1024, reach: 26, ao: 'Performance', aoHalf: true, bloom: true, focus: true, grass: .55, leaves: .8, far: 100, parts: 700, small: 115, near: 6.5, land: 20, shade: 2, tris: 0, tex: 1 },
  low:    { pixels: .9e6, dpr: 1, low: .6, shadow: 1024, reach: 22, ao: '', aoHalf: true, bloom: true, focus: false, grass: .3, leaves: .6, far: 80, parts: 400, small: 85, near: 3, land: 8, shade: 2, tris: 1, tex: .5 },
};
// one rung at a time, the cheapest loss first
export const LADDER = [['scale', .85], ['grass', .6], ['aoOff', 1], ['reach', .75], ['scale', .72], ['bloomOff', 1], ['tris', 1], ['scale', .6], ['shadowOff', 1]];
const GRADE = { uniforms: { tDiffuse: { value: null }, sat: { value: 1.1 }, sh: { value: new THREE.Vector3(.93, 1, 1.06) }, hi: { value: new THREE.Vector3(1.05, 1, .93) }, grain: { value: .014 }, vig: { value: .75 }, t: { value: 0 }, bright: { value: 1 }, fade: { value: 0 }, fadeTo: { value: new THREE.Vector3(0, 0, 0) }, purple: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat,grain,vig,t,bright,fade,purple; uniform vec3 sh,hi,fadeTo; varying vec2 u; void main(){ vec3 c=texture2D(tDiffuse,u).rgb; c=pow(max(c,0.0),vec3(1.0/bright)); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); c=mix(c*sh,c*hi,smoothstep(.15,.75,l)); c=c*c*(3.0-2.0*c)*.35+c*.65; vec2 q=u-.5; float r=dot(q,q); c*=1.0-r*vig; c=mix(c,c*vec3(.72,.5,1.05)+vec3(.10,.0,.18)*r*2.0,purple*smoothstep(.05,.5,r)); float n=fract(sin(dot(gl_FragCoord.xy+t*61.0,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)*grain; c=mix(c,fadeTo,fade); gl_FragColor=vec4(c,1.0);} ` };

// The blur of a lens. It reads the depth that the first pass already wrote, so the scene is not drawn a second time.
const BLUR = { uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focus: { value: 8 }, aperture: { value: .00016 }, maxblur: { value: .0055 }, near: { value: .1 }, far: { value: 400 }, aspect: { value: 16 / 9 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse,tDepth; uniform float focus,aperture,maxblur,near,far,aspect; varying vec2 u; float z(vec2 p){ float d=texture2D(tDepth,p).r; return near*far/(far-d*(far-near)); } float coc(float d){ return clamp(abs(d-focus)*aperture,0.0,maxblur); }
  void main(){ float d0=z(u),c0=coc(d0); vec3 s=texture2D(tDiffuse,u).rgb; float w=1.0; for(int i=1;i<36;i++){ float f=float(i),r=sqrt(f/36.0),a=f*2.39996; vec2 o=vec2(cos(a),sin(a)*aspect)*r*maxblur; float d=z(u+o),c=coc(d); if(d>d0) c=min(c,c0*1.2); float k=smoothstep(r*maxblur-.0008,r*maxblur+.0004,c); s+=min(texture2D(tDiffuse,u+o).rgb,vec3(6.0))*k; w+=k; } gl_FragColor=vec4(s/w,1.0); }` };

export class Screen {
  constructor(canvas, scene, camera, { quality = 'high', keep = false } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: keep, stencil: false });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; this.scene = scene; this.camera = camera; this.scale = 1; this.rung = 0; this.w = 1280; this.h = 720; this.cut = {}; this.drawn = 0; this.quality = quality; r.shadowMap.autoUpdate = false; coarseShadows(r); this.build();
  }
  get level() { return LEVEL[this.quality] || LEVEL.high; }
  build() {
    const { r, scene, camera } = this, L = this.level; if (this.comp) { for (const p of this.comp.passes) if (p.dispose) p.dispose(); this.comp.dispose(); } const [w, h] = this.pixels(); this.pw = w; this.ph = h; r.setPixelRatio(1); r.setSize(w, h, false);
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }), c = this.comp = new EffectComposer(r, rt); c.setPixelRatio(1); c.setSize(w, h);
    this.ao = null; if (L.ao && !this.cut.aoOff) { const ao = this.ao = new N8AOPass(scene, camera, w, h); Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: 1, intensity: 3, gammaCorrection: false, halfRes: L.aoHalf }); ao.setQualityMode(L.ao); c.addPass(ao); } else c.addPass(new RenderPass(scene, camera));
    this.focus = null; if (L.focus && this.ao) { const first = this.ao; this.focus = new ShaderPass(BLUR); this.focus.material.uniforms.tDepth = { get value() { return first.beautyRenderTarget.depthTexture; } }; this.focus.uniforms = this.focus.material.uniforms; this.focus.enabled = false; c.addPass(this.focus); }
    this.bloom = null; if (L.bloom && !this.cut.bloomOff) { this.bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .32, .8, .82); c.addPass(this.bloom); } c.addPass(new OutputPass()); this.grade = new ShaderPass(GRADE); c.addPass(this.grade); this.clear = null; if (this.sharp && this.view) { this.clear = new Contrast(this.view); c.addPass(this.clear); } this.fxaa = new ShaderPass(FXAAShader); this.fxaa.uniforms.resolution.value.set(1 / w, 1 / h); c.addPass(this.fxaa); if (this.look) this.setLook(this.look);
  }
  pixels() { const L = this.level, d = Math.min(globalThis.devicePixelRatio || 1, L.dpr); let w = this.w * d, h = this.h * d; const k = Math.min(1, Math.sqrt(L.pixels / (w * h))) * this.scale; return [Math.max(320, Math.round(w * k / 2) * 2), Math.max(180, Math.round(h * k / 2) * 2)]; }
  size(w, h) { this.w = w; this.h = h; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); const [a, b] = this.pixels(); if (a !== this.pw || b !== this.ph) this.build(); }
  setLook(L) { this.look = L; const v = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }, g = this.grade.uniforms, bal = (x) => { const m = (x.x + x.y + x.z) / 3; return x.divideScalar(m || 1); }; this.r.toneMappingExposure = L.exposure; if (this.bloom) this.bloom.strength = L.bloom; g.sat.value = L.saturation; g.sh.value.copy(bal(v(L.tintShadows))).multiply(new THREE.Vector3(.97, 1, 1.03)); g.hi.value.copy(bal(v(L.tintLights))).multiply(new THREE.Vector3(1.03, 1, .96)); }
  comfort(s) { const g = this.grade.uniforms; g.grain.value = s.grain ? .014 : 0; g.bright.value = s.bright || 1; this.blurOk = s.blur; if (!!s.contrast !== !!this.sharp) { this.sharp = !!s.contrast; this.build(); } }
  // slow for a while: give up one rung. Returns its name.
  stepDown() { if (this.rung >= LADDER.length) return ''; const [k, v] = LADDER[this.rung++]; if (k === 'scale') this.scale = v; else this.cut[k] = v; this.build(); return k; }
  render(dt) { if (this.focus && this.focus.enabled) { const u = this.focus.uniforms, C = this.camera; u.near.value = C.near; u.far.value = C.far; u.aspect.value = this.pw / this.ph; } this.grade.uniforms.t.value = (this.grade.uniforms.t.value + dt) % 10; this.r.info.reset(); // on the lighter settings shadows are drawn for every second picture only: a sixtieth of a second later nobody can tell
    this.r.shadowMap.needsUpdate = this.drawn++ % (this.level.shade || 1) === 0; this.comp.render(dt); }
}
