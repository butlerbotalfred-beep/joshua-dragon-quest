// Light and air. Every material in the game shares these numbers, so a chapter's light can change while playing.
// The air is a height fog that takes its color from the direction you look: cool away from the sun, warm toward it.
import * as THREE from 'three';
import { looks as LOOKS } from '../../data/all.js';
const v3 = () => ({ value: new THREE.Vector3() });
export const AIR = { aSun: v3(), aLit: v3(), aCool: v3(), aWarm: v3(), aHigh: v3(), aFog: { value: new THREE.Vector4(.02, .085, 0, 1) }, aMist: { value: new THREE.Vector4(0, 0, 0, 0) }, aTime: { value: 0 }, aWind: { value: new THREE.Vector3(.7, .4, 1) }, aFeet: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) } };
export const AIR_PARS = `uniform vec3 aSun, aCool, aWarm, aHigh; uniform vec4 aFog, aMist;
float mh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float mn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y); }
// mist that lies on the ground: how much of the way from the eye runs below its surface. It has no edges, whatever stands in it. aMist: top, wandering, thickness, softness
float mistAmount(vec3 p, float L){ vec2 q=p.xz*.13+vec2(aMist.y,aMist.y*.6); float n=mn(q)*.6+mn(q*2.7+4.0)*.4; float top=aMist.x+(n-.5)*.7, b=top-p.y, c=max(cameraPosition.y-top,0.0); if(b<=0.0) return 0.0; float way=min(L*b/(b+c+.001),26.0)*smoothstep(0.0,aMist.w,b); return .9*(1.0-exp(-way*aMist.z*(.35+1.3*n))); }
vec3 fogTint(vec3 dir){ float s=max(dot(dir,aSun),0.0); vec3 base=mix(aCool,aHigh,smoothstep(-.25,.45,dir.y)); return base+aWarm*(pow(s,3.0)*.42+pow(s,14.0)*.95); }
float fogAmount(vec3 p, float L){ float hh=exp(-max(p.y-aFog.z,0.0)*aFog.y); return clamp(1.0-exp(-pow(L*aFog.x*(.45+.75*hh),1.35)),0.0,1.0)*aFog.w; }`;
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFW;\n#endif';
C.fog_vertex = `#ifdef USE_FOG\n{ vec4 fw=vec4(transformed,1.0);\n#ifdef USE_BATCHING\nfw=batchingMatrix*fw;\n#endif\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFW=(modelMatrix*fw).xyz; }\n#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG\nvarying vec3 vFW;\n${AIR_PARS}\n#endif`;
C.fog_fragment = `#ifdef USE_FOG\n{ vec3 v=vFW-cameraPosition; float L=length(v); vec3 dir=v/max(L,1e-4); float f=fogAmount(vFW,L); float mi=aMist.z>0.0?mistAmount(vFW,L):0.0;\n#ifdef FOG_ADD\ngl_FragColor.rgb*=(1.0-f)*(1.0-mi);\n#else\ngl_FragColor.rgb=mix(mix(gl_FragColor.rgb,aCool*1.7+aHigh*.35+aWarm*(.12+.4*pow(max(dot(dir,aSun),0.0),4.0)),mi),fogTint(dir),f);\n#endif\n}\n#endif`;
// beyond the square that the shadow map covers a wood is not suddenly sunny: the shadow runs out softly into a middle value.
// That value travels in the third decimal place of the shadow's softness, which costs no further uniform.
{ const a = C.shadowmap_pars_fragment, i = a.indexOf('float getShadow('), j = a.indexOf('return mix( 1.0, shadow, shadowIntensity );', i), f = `float farS=clamp((shadowRadius-3.0)*10.0,0.0,1.0); vec2 eq=min(shadowCoord.xy,1.0-shadowCoord.xy); shadow=mix(farS,shadow,frustumTest?smoothstep(0.0,.09,min(eq.x,eq.y)):0.0); `; if (i < 0 || j < 0) console.warn('the shadow code of the library has changed'); else C.shadowmap_pars_fragment = a.slice(0, j) + f + a.slice(j); }
export const share = (s) => { Object.assign(s.uniforms, AIR); };
// materials that say nothing else still get the shared air
THREE.Material.prototype.onBeforeCompile = function (s) { share(s); };
// add to a material's shader without losing the air: patch(material, (shader) => ..., 'name')
export function patch(m, f, key) { const old = m.userData.patches || []; m.userData.patches = [...old, f]; m.onBeforeCompile = (s, r) => { share(s); for (const q of m.userData.patches) q(s, r); }; const k = (m.userData.key || '') + '|' + key; m.userData.key = k; m.customProgramCacheKey = () => k; return m; }

const raw = (hex, k = 1) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255 * k, (n >> 8 & 255) / 255 * k, (n & 255) / 255 * k]; };
// how the sky looks over each place, where one can see it: zenith color, clouds, stars
const SKY = { park: [[.10, .24, .50], .55, 0], sky: [[.09, .22, .48], .5, 0], forest: [[.20, .30, .30], .1, 0], dawn: [[.16, .22, .42], .45, .15], sunrise: [[.17, .22, .44], .5, .1], sunset: [[.14, .15, .34], .5, .1], night: [[.012, .02, .055], .22, 1], none: [[.01, .01, .02], 0, 0] };
// further kinds of light that the build needed beside those of the plan
const MORE = { lane: { lantern: .5, sun: '#ffe3b4', sunPower: 5.6, sunHeight: 34, sunSide: -52, sky: 'park', skyPower: .75, fogDensity: .0052, fogColor: '#5f7f92', fogTowardSun: '#b98a50', high: .72, ground: '#4a4426', exposure: 1.02, bloom: .24, tintShadows: '#f3f4f2', tintLights: '#fff2d8', saturation: 1.1, clouds: .28 } };
const PLAN = LOOKS.looks || LOOKS;
// what the build changed in the plan's lights after looking at them
const OVER = { 'cavern-ember': { dust: .5, sunHeight: 22, sunSide: 28, sunPower: 3.4, sun: '#ff9a58', hemi: 1, ground: '#c04c1e', fill: '#7f93c4', fillPower: .8, fogDensity: .0095, fogColor: '#2a1513', fogTowardSun: '#a8451e', high: 1, bloom: .42, skyPower: .4, lantern: .8 }, 'woods-day': { ground: '#7a5a34', fill: '#d8c8a0', fillPower: .6, hemi: .42, fogColor: '#1f2f2c', saturation: 1.16, lantern: .45, fogDensity: (PLAN['woods-day'] || {}).fogDensity * .72 }, 'lane': {}, meadow: { fogDensity: .0021, fogColor: '#6f9cc0', fogTowardSun: '#6a5a3c', fill: '#c8c6a8', fillPower: .7, high: .5, sunSide: -74, sunPower: 5.6, sunHeight: 34, ground: '#5a5a2c', clouds: .62, saturation: 1.2, zenith: '#1f56a4', bloom: .12, skyPower: .7 } };
OVER['canopy-crown'] = { fogColor: '#2c4470', fogTowardSun: '#6e3c18', zenith: '#1d4a9a', fogDensity: .0022, high: .72, fill: '#a8c4f0', fillPower: .7, ground: '#6a5a4a', clouds: .75, saturation: 1.22, sunPower: 6.2, sunHeight: 14, sunSide: -30, skyPower: .62, bloom: .16 };
OVER['canopy-lamps'] = { sun: '#ffa870', fogColor: '#1a3264', fogTowardSun: '#54281a', fogDensity: .0082, fogHeight: .012, high: .6, zenith: '#1a3768', sunPower: 1.9, sunHeight: 12, sunSide: -52, sky: 'sunset', skyPower: .5, fill: '#8fa8dc', fillPower: .75, clouds: .5, open: .5, saturation: 1.16, bloom: .42, exposure: 1.16, ground: '#3c3630' };
OVER['canopy-rose'] = { sun: '#ffb070', fogColor: '#5c4048', fogTowardSun: '#c87038', fogDensity: .0062, fogHeight: .02, high: .62, zenith: '#2c5cb8', sunPower: 6.6, sunHeight: 20, sunSide: -58, sky: 'sunset', skyPower: .66, fill: '#b8b8e0', fillPower: .7, clouds: .8, open: .95, saturation: 1.14, bloom: .3, exposure: 1.1, ground: '#4a4030' };
OVER['canopy-mist'] = { fogColor: '#2f4a44', fogTowardSun: '#4c4a22', fogDensity: .0056, fogHeight: .012, high: .95, zenith: '#5d7a6c', sunPower: 7, sunHeight: 46, sunSide: -34, sky: 'forest', skyPower: .95, fill: '#d8ecd0', fillPower: .7, clouds: .3, open: .5, saturation: 1.14, bloom: .24, ground: '#5a5a3c' };
for (const k in OVER) if (PLAN[k]) PLAN[k] = { ...PLAN[k], ...OVER[k] };
// 2.2 at noon: the same trees, inside the mist, lit from straight above like the inside of a pearl
PLAN['canopy-pearl'] = { ...PLAN['canopy-mist'], fogColor: '#46606f', fogTowardSun: '#8a6644', zenith: '#8fa6b4', fogDensity: .0058, sun: '#fff0d6', sunPower: 6.4, sunHeight: 64, sunSide: -24, fill: '#cfe0f0', fillPower: .8, bloom: .26, saturation: 1.18, ground: '#6a6250' };
// the same light under the name of the place it is used in, with what that place needs on top
const GOLD = { fogDensity: .0055, fogTowardSun: '#5a3f22', fogColor: '#43535c', sunSide: -34, sunHeight: 17 }, DAWN = { fogDensity: .0072, fogTowardSun: '#74452a', fogColor: '#39465a', sunHeight: 13, sunSide: -24, sunPower: 5.4, bloom: .24, saturation: 1.14 };
const MOON = { sunPower: 2.7, sunHeight: 21, sunSide: 9, fogDensity: .0135, fogColor: '#12203a', fogTowardSun: '#2f4a78', skyPower: .42, exposure: 1.16, bloom: .4, fill: '#5a78b8', fillPower: .35, clouds: .3, tintLights: '#eaf0ff' };
const AS = {
  // the Caverns. The light comes from the floor: a strong warm one from below, a weak cold one from behind, and one that says where the fire is
  'cavern-golem': ['cavern-fire', { dust: .5, sunHeight: 30, sunSide: -112, sunPower: 3.4, sun: '#ffb27a', hemi: 1.15, ground: '#e04e18', fill: '#7f93c4', fillPower: .7, fogDensity: .0075, fogColor: '#1f0f0d', fogTowardSun: '#a83c18', high: .8, bloom: .5, skyPower: .3, lantern: .8 }], 'cavern-white': ['cavern-fire', { dust: .5, sunHeight: 36, sunSide: 0, sunPower: 4.6, sun: '#ffb87a', hemi: .9, ground: '#c04a1c', fill: '#8094c4', fillPower: .6, fogDensity: .012, fogColor: '#231213', fogTowardSun: '#c8602c', high: .8, bloom: .5, skyPower: .3, lantern: .5 }],
  'cavern-door': ['cavern-brass', { dust: .5, sunHeight: 50, sunSide: 146, sunPower: 6, sun: '#e4e2b4', sky: 'forest', open: 0, skyPower: .55, hemi: .5, ground: '#5a4a34', fill: '#8fb0a0', fillPower: .6, fogDensity: .012, fogColor: '#17211f', fogTowardSun: '#5d6a48', high: 1, bloom: .3, lantern: 1.4 }], 'cavern-sea': ['cavern-ember', { dust: .5, sunHeight: 20, sunSide: 0, sunPower: 4, sun: '#ff9a55', hemi: 1.3, ground: '#e8551c', fill: '#7f93c4', fillPower: .6, fogDensity: .006, fogColor: '#3a1710', fogTowardSun: '#c8552a', high: 1, bloom: .45, skyPower: .3 }],
  'cavern-ash': ['cavern-ember', { dust: .5, sunHeight: 27, sunSide: 48, sunPower: 5, sun: '#ffc096', hemi: 1.6, ground: '#96604c', fill: '#9cacd4', fillPower: 1, fogDensity: .0075, fogColor: '#3c2624', fogTowardSun: '#b85a34', high: 1.25, bloom: .4, skyPower: .35 }], 'cavern-bronze': ['cavern-brass', { dust: .5, sunHeight: 38, sunSide: -40, sunPower: 5.4, sun: '#ffc48a', hemi: 1.2, ground: '#b86a34', fill: '#7f9cc0', fillPower: .7, fogDensity: .0058, fogColor: '#2c221e', fogTowardSun: '#a8602e', high: 1.1, bloom: .35, skyPower: .55, sky: 'none' }],
  'cavern-eye': ['cavern-brass', { dust: .5, sunHeight: 30, sunSide: 0, sunPower: 5, sun: '#ff9a50', hemi: .9, ground: '#c85a28', fill: '#7f9cc0', fillPower: .6, fogDensity: .0062, fogColor: '#2a1a16', fogTowardSun: '#b85a2c', high: 1.1, bloom: .45, skyPower: .5 }], 'cavern-rails': ['cavern-brass', { dust: .5, sunHeight: 30, sunSide: 30, sunPower: 5.4, sun: '#ffc490', hemi: 1.7, ground: '#c85c28', fill: '#7f98c4', fillPower: .7, fogDensity: .0052, fogColor: '#2c1a17', fogTowardSun: '#94482a', high: 1, bloom: .4, skyPower: .45 }],
  'cavern-crystal': ['cavern-brass', { dust: .5, sunHeight: 40, sunSide: -50, sunPower: 3, sun: '#a8d4ff', hemi: 1, ground: '#2f7fb4', fill: '#ffb070', fillPower: .5, fogDensity: .007, fogColor: '#0d2134', fogTowardSun: '#24587c', high: 1.2, bloom: .5, skyPower: .6, tintLights: '#e4f2ff' }], 'cavern-dark': ['cavern-brass', { dust: .5, sunHeight: 60, sunSide: 20, sunPower: .5, sun: '#8a9cc4', hemi: .35, ground: '#3a2a24', fill: '#7f93c4', fillPower: .3, fogDensity: .02, fogColor: '#0b0c12', fogTowardSun: '#1c1a20', high: .6, bloom: .5, skyPower: .14, lantern: 3 }],
  'cavern-forge': ['cavern-ember', { dust: .26, sunHeight: 26, sunSide: -36, sunPower: 3.4, sun: '#ff9c58', hemi: .95, ground: '#b8502a', fill: '#7f93bc', fillPower: .7, fogDensity: .012, fogColor: '#241713', fogTowardSun: '#a8502a', high: 1, bloom: .4, skyPower: .5 }], 'cavern-nest': ['cavern-ember', { dust: .5, sunHeight: 40, sunSide: 20, sunPower: 3, sun: '#ffc890', hemi: 1.1, ground: '#d0703a', fill: '#a0a8d0', fillPower: .7, fogDensity: .01, fogColor: '#33201a', fogTowardSun: '#e0904c', high: 1, bloom: .4, skyPower: .5, lantern: 1.6 }],
  'cavern-song': ['cavern-black', { dust: .16, sunPower: 0, hemi: .022, ground: '#1a1008', fill: '#8094c4', fillPower: .02, fogDensity: .03, fogColor: '#000000', fogTowardSun: '#000000', high: 1, skyPower: .02, lantern: 12, bloom: .4 }],
  'cavern-painted': ['cavern-ember', { dust: .4, sunPower: 1.4, sunHeight: 60, sunSide: 180, sun: '#ffb068', hemi: .5, ground: '#a8602c', fill: '#c89a68', fillPower: .3, fogDensity: .0035, fogColor: '#1c100a', fogTowardSun: '#3a2010', high: 1, skyPower: .25, lantern: 2.2, bloom: .36 }],
  'cavern-camp': ['cavern-black', { dust: .5, sunPower: .6, sunHeight: 70, sunSide: 10, sun: '#9fb4ff', hemi: .22, ground: '#5a3018', fill: '#8094c4', fillPower: .2, fogDensity: .018, fogColor: '#0a0708', fogTowardSun: '#140d0c', high: .5, skyPower: .1, lantern: 3.2 }],
  'canopy-vine': ['canopy-crown', { sun: '#ffdc9a', sunPower: 6.8, sunHeight: 52, sunSide: 38, fogColor: '#3c5444', fogTowardSun: '#8a7434', fogDensity: .0085, fogHeight: .02, high: .8, zenith: '#4f86b4', sky: 'forest', skyPower: 1.05, fill: '#cfe6c4', fillPower: 1, clouds: .5, open: .9, bloom: .3, exposure: 1.1, saturation: 1.12, ground: '#4a4a2c' }], 'canopy-heart': ['canopy-crown', { fogColor: '#41564a', fogTowardSun: '#7a5a2c', fogDensity: .0062, sunHeight: 44, sunSide: 60, sunPower: 6, skyPower: 1.15, fillPower: 1, fill: '#ffe2b4', sky: 'forest', zenith: '#8a8f6a', high: .8, bloom: .26, exposure: 1.08 }], 'canopy-high': ['canopy-crown', { sunHeight: 34, sunSide: 40, fogColor: '#3f6496', fogTowardSun: '#6a5030', zenith: '#1b4fa8', sunPower: 5.6, clouds: .8 }], oak: ['woods-day', { fogDensity: .019, fogColor: '#2c3a40', fogTowardSun: '#f2c890', sunHeight: 62, skyPower: .62, fillPower: .7, bloom: .4 }], creek: ['woods-fog', { fogDensity: .0165, fogColor: '#37494f', fogTowardSun: '#3a3f38', high: .8, sunPower: 4.6, sunHeight: 30, skyPower: .62, fogHeight: .12, clouds: .5, mist: [.7, .065, .7] }], mill: ['woods-gold', GOLD], 'mill-gold': ['woods-gold', GOLD], hollow: ['woods-night', { ...MOON, mist: [.45, .06, .6] }], 'hollow-night': ['woods-night', { ...MOON, mist: [.45, .06, .6] }], dawn: ['woods-dawn', DAWN], stones: ['woods-dawn', { ...DAWN, mist: [.6, .06, .8] }], 'mist-morning': ['woods-dawn', { ...DAWN, sunHeight: 14, fogDensity: .0068, mist: [.6, .06, .8] }], woods: ['woods-day', {}] };
for (const k in AS) if (!PLAN[k]) MORE[k] = { ...PLAN[AS[k][0]], ...AS[k][1] };
export const lookOf = (id) => PLAN[id] || MORE[id] || PLAN['woods-day'];
export const addLook = (id, l) => { if (PLAN[id]) PLAN[id] = { ...PLAN[id], ...l }; else MORE[id] = l; };

export class Light {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer; this.envs = {}; this.id = '';
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 3; scene.add(sun, sun.target);
    const fill = this.fill = new THREE.DirectionalLight(0x9cc4ff, .5); scene.add(fill, fill.target);
    this.hemi = new THREE.HemisphereLight(0xbcd4ff, 0x403828, .25); scene.add(this.hemi); scene.fog = new THREE.FogExp2(0xffffff, .02);
    this.lamps = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffb060, 0, 14, 1.7); scene.add(l); this.lamps.push(l); }
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...AIR, sZen: v3(), sCloud: { value: 0 }, sStar: { value: 0 }, sOpen: { value: 0 }, sAur: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }',
      fragmentShader: AIR_PARS + `varying vec3 d; uniform vec3 sZen; uniform float sCloud,sStar,sOpen,sAur,aTime;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ float s=0.0,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){ vec3 r=normalize(d); vec3 c=fogTint(r); float up=smoothstep(-.02,.14,r.y)*sOpen; vec3 z=mix(aHigh*1.05,sZen*1.8,smoothstep(-.06,.34,r.y)); float s=max(dot(r,aSun),0.0); z+=aWarm*(pow(s,5.0)*.25+pow(s,60.0)*.8); 
        if(sStar>0.0&&r.y>0.0){ vec2 q=r.xz/(r.y+.35)*70.0; float k=h(floor(q)); vec2 f=fract(q)-.5; z+=vec3(.9,.95,1.1)*sStar*step(.965,k)*smoothstep(.16,.0,length(f))*(.6+.4*sin(aTime*1.7+k*90.0)); }
        if(sStar>.5&&r.y>0.0){ float q=(1.0-s)*2600.0; z+=vec3(.95,1.0,1.12)*(smoothstep(1.0,.86,q)*(1.5-.5*fb(r.xy*46.0)-.35*fb(r.xy*19.0))+.22*exp(-q*.10)+.10*exp(-q*.012)); }
        if(sAur>0.0&&r.y>0.0){ vec2 q=r.xz/(r.y+.25); float b=fb(vec2(q.x*1.1+aTime*.012,q.y*.5)); float w=smoothstep(.09,.0,abs(b-.5+.12*sin(q.x*1.7+aTime*.05)))*smoothstep(.02,.35,r.y); z+=sAur*w*mix(vec3(.10,.75,.45),vec3(.35,.25,.85),smoothstep(.2,.8,r.y)); }
        if(sCloud>0.0&&r.y>0.0){ vec2 q=r.xz/(r.y+.18)*1.05; float cl=fb(q+aTime*.004); float m=smoothstep(.52,.78,cl)*sCloud*1.6; float lit=.5+.5*smoothstep(.45,.75,fb(q+aSun.xz*.22)); vec3 cc=mix(aHigh*1.7+aWarm*.35,aHigh*.75,lit*.8)+aWarm*pow(s,8.0)*.8; z=mix(z,cc,clamp(m,0.0,.92)); }
        c=mix(c,z,up); c=mix(c,vec3(dot(c,vec3(.3))),0.0); gl_FragColor=vec4(c,1.0); }` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky);
  }
  // the light of skies this chapter does not have
  sweep(names) { for (const n in this.envs) if (n !== 'night' && !names.includes(n)) { const t = this.envs[n]; if (t.renderTarget) t.renderTarget.dispose(); else t.dispose(); delete this.envs[n]; } }
  async env(name) {
    if (this.envs[name]) return this.envs[name]; if (name === 'none') return null; const file = name === 'sky' ? 'park' : name;
    const [{ EXRLoader }, m] = await Promise.all([import('three/addons/loaders/EXRLoader.js'), import(`../../vendor/sky/${file}.exr.js`)]); const e = await new EXRLoader().loadAsync(m.default); e.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(this.renderer); const t = pm.fromEquirectangular(e).texture; pm.dispose(); e.dispose(); this.envs[name] = t; return t;
  }
  // yaw: which way the route runs where this light begins; the sun's side is counted from there
  async set(id, yaw = 0, quick = false) {
    const L = lookOf(id); this.id = id; this.yaw = yaw; this.put(L, sunDir(L, yaw)); if (!quick) this.scene.environment = await this.env(L.sky) || await this.env('night'); if (this.onLook) this.onLook(L);
  }
  // partly one light and partly another
  mix(a, b, k, ya, yb) { const A = lookOf(a), B = lookOf(b), L = { ...(k < .5 ? A : B) }; for (const f of ['sunPower', 'skyPower', 'fogDensity', 'exposure', 'bloom', 'saturation', 'fogHeight', 'hemi', 'fillPower', 'clouds', 'stars', 'open', 'aurora', 'lantern', 'high']) if (A[f] !== undefined || B[f] !== undefined) { const x = A[f] ?? DEF[f] ?? B[f], y = B[f] ?? DEF[f] ?? A[f]; L[f] = x + (y - x) * k; } for (const f of ['sun', 'fill', 'fogColor', 'fogTowardSun', 'tintShadows', 'tintLights', 'zenith', 'ground']) { const x = A[f] || B[f], y = B[f] || A[f]; if (x && y) L[f] = '#' + C1.set(x).lerp(C2.set(y), k).getHexString(); } const d = sunDir(A, ya).lerp(sunDir(B, yb), k).normalize(); this.put(L, d); const e = this.envs[(k < .5 ? A : B).sky]; if (e) this.scene.environment = e; if (this.onLook) this.onLook(L); }
  put(L, d) {
    this.sun.shadow.radius = 3 + .1 * (L.shade ?? { forest: .45, night: .55, dawn: .5 }[L.sky] ?? 1);
    this.look = L; this.dir = d; AIR.aSun.value.copy(d);
    const lightDir = this.lightDir = d.clone(); if (lightDir.y < .22) { lightDir.y = .22; lightDir.normalize(); }
    this.sun.color.set(L.sun); this.sun.intensity = L.sunPower; AIR.aLit.value.set(this.sun.color.r, this.sun.color.g, this.sun.color.b).multiplyScalar(L.sunPower); this.fill.color.set(L.fill || '#9cc4ff'); this.fill.intensity = L.fillPower ?? .55; this.fogD = L.fogDensity;
    AIR.aCool.value.fromArray(raw(L.fogColor)); AIR.aWarm.value.fromArray(raw(L.fogTowardSun)); const c = AIR.aCool.value, sk = SKY[L.sky] || SKY.forest; AIR.aHigh.value.set(c.x * 2.5 + .03, c.y * 2.1 + .02, c.z * 1.9 + .01).multiplyScalar(L.high ?? (L.sky === 'night' || L.sky === 'none' ? .55 : 1)); AIR.aFog.value.set(L.fogDensity, L.fogHeight ?? .085, 0, 1); const mi = L.mist || [0, 0, 1]; this.mistUp = mi[0]; AIR.aMist.value.z = mi[1]; AIR.aMist.value.w = mi[2] ?? .5;
    const S = this.sky.material.uniforms; S.sZen.value.fromArray(L.zenith ? raw(L.zenith) : sk[0]); S.sCloud.value = L.clouds ?? sk[1]; S.sStar.value = L.stars ?? sk[2]; S.sOpen.value = L.open ?? (L.sky === 'forest' ? .25 : L.sky === 'none' ? 0 : 1); S.sAur.value = L.aurora || 0;
    this.hemi.color.setRGB(...raw(L.fogColor, 2.6).map((v) => Math.min(1, v + .12))); this.hemi.groundColor.set(L.ground || '#3c3226'); this.hemi.intensity = L.hemi ?? .3;
    this.scene.environmentIntensity = L.skyPower; 
  }
  shadows(size, reach) { const s = this.sun.shadow; if (size !== s.mapSize.x) { s.mapSize.set(size, size); if (s.map) { s.map.dispose(); s.map = null; } } this.reach = reach; Object.assign(s.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: 190 }); s.camera.updateProjectionMatrix(); this.sun.castShadow = size > 0; }
  // the mist lies on the ground the family walks on
  mist(y, dt) { const m = AIR.aMist.value, t = y + (this.mistUp || 0); m.x = this.mistY === undefined || Math.abs(m.x - t) > 6 ? t : m.x + (t - m.x) * Math.min(1, dt * .8); this.mistY = m.x; m.y += dt * .035; }
  // the shadow's square follows the player, in whole steps of its own dots so that edges don't crawl
  follow(at, look, dt) {
    const D = this.lightDir, r = this.reach || 40, cx = at.x + look.x * r * .55, cz = at.z + look.z * r * .55, S = this.sun; const step = 2 * r / S.shadow.mapSize.x; const right = R_.crossVectors(UP, D).normalize(), up = U_.crossVectors(D, right); const p = P_.set(cx, at.y, cz), a = Math.round(p.dot(right) / step) * step, b = Math.round(p.dot(up) / step) * step, c = p.dot(D); p.copy(right).multiplyScalar(a).addScaledVector(up, b).addScaledVector(D, c);
    S.target.position.copy(p); S.position.copy(p).addScaledVector(D, 95); S.target.updateMatrixWorld(); this.fill.target.position.copy(p); this.fill.position.copy(p).add(R_.set(-D.x * 14, 9, -D.z * 14)); this.fill.target.updateMatrixWorld(); this.sky.position.copy(at); AIR.aTime.value += dt;
  }
}
const sunDir = (L, yaw) => { const e = L.sunHeight * Math.PI / 180, a = yaw - (L.sunSide || 0) * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
const DEF = { fogHeight: .085, hemi: .3, fillPower: .55, high: 1 }, C1 = new THREE.Color(), C2 = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0), R_ = new THREE.Vector3(), U_ = new THREE.Vector3(), P_ = new THREE.Vector3();
