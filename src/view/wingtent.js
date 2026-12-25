// The place under her wings: a round room made of dragon, with one candle in it. Warm, red and black, and quiet, with stones on the roof.
import * as THREE from 'three';
import { patch } from './air.js';
import { mesh, lamp, near } from './cavern.js';
import { cord, at, join } from './shapes.js';
import { NOISE } from './glass.js';
import { maker } from '../core/rng.js';
const TAU = Math.PI * 2, RIBS = 11, W = 4.1, H = 3.35;
// how far out the skin is, at an angle and a height from 0 to 1: tight over the long bones of the wing, hanging a little between them
const out = (a, v) => { const rib = Math.abs(Math.cos(a * RIBS / 2)); return W * Math.pow(Math.max(0, 1 - Math.pow(v, 2.3)), .5) * (1 - .10 * (1 - rib) * Math.sin(v * Math.PI) + .035 * Math.sin(a * 3 + 1)); };
const heart = (s) => { const q = new THREE.Shape(); q.moveTo(0, -1); q.bezierCurveTo(-1.5, .1, -.9, 1.15, 0, .5); q.bezierCurveTo(.9, 1.15, 1.5, .1, 0, -1); const g = new THREE.ExtrudeGeometry(q, { depth: .12, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 4, curveSegments: 14 }); g.scale(s, s, s); g.deleteAttribute('uv'); return g; };

export function wingTent(k, { x, z }) {
  const y = k.h(x, z), G = new THREE.Group(), u = { uHit: { value: 0 }, uIn: { value: 0 } }; G.position.set(x, y, z); G.visible = false; k.root.add(G);
  const A = 132, B = 34, P = [], U = [], I = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * TAU, v = j / B, r = out(a, v); P.push(Math.sin(a) * r, v * H - .05, Math.cos(a) * r * .92); U.push(i / A * RIBS, v); } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const p = j * (A + 1) + i; I.push(p, p + 1, p + A + 1, p + 1, p + A + 2, p + A + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  // skin with the light behind it: it glows where it is thin, and veins run through it
  const m = new THREE.MeshStandardMaterial({ color: 0x4a1713, roughness: .62, side: THREE.DoubleSide }); patch(m, (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSk; varying vec3 vSp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSk=uv; vSp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vSk; varying vec3 vSp; uniform float uHit,aTime;\n${NOISE}`).replace('#include <opaque_fragment>', `float rb=abs(fract(vSk.x+.5)-.5)*2.0,thin=smoothstep(.10,.9,rb)*smoothstep(1.0,.55,vSk.y); float n=n3(vSp*1.3),v1=smoothstep(.05,.0,abs(n3(vSp*vec3(2.1,1.1,2.1)+4.0)-.5)),v2=smoothstep(.06,.0,abs(n3(vSp*4.3)-.5)); outgoingLight*=.55+.6*n; outgoingLight+=vec3(.20,.026,.012)*thin*(.35+.75*n)*(.9+.12*sin(aTime*1.1)); outgoingLight*=1.0-.55*v1*thin-.3*v2*thin; outgoingLight+=vec3(.5,.10,.04)*uHit*thin*smoothstep(.35,.8,n3(vSp*.9+floor(aTime*7.0)));\n#include <opaque_fragment>`); }, 'wingskin'); const skin = mesh(g, m); skin.castShadow = false; G.add(skin);
  // the bones of it, thick at the top where they come from her shoulder, and the floor's edge where the claws hold it down
  const l = [], q = maker(6); for (let i = 0; i < RIBS; i++) { const a = i / RIBS * TAU, pts = []; for (let j = 0; j <= 12; j++) { const v = j / 12, r = out(a, v) - .04; pts.push([Math.sin(a) * r, v * H, Math.cos(a) * r * .92]); } l.push(cord(pts, .085 + .03 * q(), 40, 9, (t) => .55 + 1.1 * t)); const r = out(a, 0) - .1; l.push(at(new THREE.ConeGeometry(.12, .62, 9).toNonIndexed(), Math.sin(a) * r, .2, Math.cos(a) * r * .92, a, -2.5)); }
  const flat = (L) => join(L.map((e) => { const o = e.index ? e.toNonIndexed() : e; o.deleteAttribute('uv'); return o; })); G.add(mesh(flat(l), new THREE.MeshStandardMaterial({ color: 0x1c1216, roughness: .55 })));
  // her chest is the roof, and what is on it is gold now
  const hm = new THREE.MeshStandardMaterial({ color: 0x5a2c0c, roughness: .4, emissive: 0xffa02c, emissiveIntensity: .8 }), hs = []; for (let i = 0; i < 5; i++) hs.push(at(heart(.40 - .03 * Math.abs(i - 2)), (i % 2 - .5) * .16, H - .62 - .11 * Math.abs(i - 1.5), -1.5 + i * .66, 0, Math.PI / 2 - .12 + (i - 2) * .16)); const hearts = mesh(flat(hs), hm); hearts.castShadow = false; G.add(hearts);
  const T = { on: 0, G, hit: 0 }, top = lamp(k, x, y + 2.3, z - .2, 0xffa440, 0, 7); let c = 0; k.tent = T;
  k.hear('hail', () => { T.hit = 1; });
  k.ticks.push((g0, dt) => { const s = g0.s.scene, on = g0.s.beat.i === 0 && !!s && s.n >= 0 && !!g0.s.vars.wingsclose; T.on = on; G.visible = on; c = near(c, on ? 1 : 0, Math.min(1, dt * 3)); const t = g0.s.t; if (on) { if (Math.random() < dt * 3.2) { T.hit = .6 + .7 * Math.random(); k.fx.dust(x + (Math.random() - .5) * 4, y + 2.6, z + (Math.random() - .5) * 3, 3, .3, [.3, .22, .2]); } } T.hit = Math.max(0, T.hit - dt * 2.6); u.uHit.value = T.hit; hearts.material.emissiveIntensity = .55 + .3 * Math.sin(t * 1.15); G.position.y = y - .03 * T.hit; top.power = c * (7 + 3 * Math.sin(t * 1.15)); });
  return T;
}
