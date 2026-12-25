// Scenes: who speaks, who looks at whom, and where the camera stands. A shot has a reason: wide to say where we are,
// medium for whoever speaks, over a shoulder for two, close for a change of mind. It cuts on a line, never in between.
import * as THREE from 'three';
import { inside, behind, wrap } from './camera.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), RAD = Math.PI / 180;
const HERO = ['joshua', 'daniel', 'vanessa', 'michael'];
export class Director {
  constructor(view) { this.v = view; this.on = false; this.talk = null; this.t = 0; this.last = ''; this.shot = null; this.side = 1; this.run = 0; }
  // ---- who is there
  who(id) { const v = this.v, C = v.castle; if (C && C.on) return C.by[id] || null; return v.heroes[id] || (v.extras && v.extras.p.get(id)) || (v.nest && v.nest.get(id)) || (v.kit && v.kit.actors && v.kit.actors[id]) || null; }
  cast() { const v = this.v; if (v.castle && v.castle.on) return v.castle.all; const l = HERO.filter((h) => !v.g.s.heroes[h].caught).map((h) => v.heroes[h]); if (v.extras) for (const p of v.extras.p.values()) if (p.show > .3) l.push(p); return l; }
  // ---- what is said
  events(list) {
    const v = this.v; for (const e of list) {
      if (e.e === 'scene') { const s = v.g.s.scene; if (s && s.lock && s.spot) this.start(e); }
      else if (e.e === 'sceneEnd' || e.e === 'skipped') this.stop();
      else if (e.e === 'line') { this.say(v.speaker(e.id), e.len, e.id); if (this.on) this.cut(e); }
    }
  }
  say(who, len, id) { const p = this.who(who); if (this.talk && this.talk.who !== who) this.last = this.talk.who; this.talk = { who, id, t: 0, len, p }; if (p && len > 1.1 && !this.v.g.fighting()) p.on({ e: 'line', len }); }
  // the opening of the speaker's mouth: from the measured voice, on the voice's own clock while it sounds
  mouth(dt) { const k = this.talk; if (!k) return 0; const S = this.v.voices, q = S && S.mix && S.saying && S.saying.id === k.id ? S.mix.now() - S.saying.t0 : k.t, l = this.v.jaws && this.v.jaws[k.id]; if (l && l.j) { const x = q * 20, i = Math.floor(x), f = (n) => (parseInt(l.j[n] || '0', 36) || 0) / 35; return Math.min(.68, (f(i) + (f(i + 1) - f(i)) * (x - i)) * .8); } return k.t < k.len - .3 ? .22 + .2 * Math.sin(q * 17) + .12 * Math.sin(q * 29) : 0; }
  // ---- every picture: eyes, heads and mouths
  update(dt) {
    const v = this.v, k = this.talk, g = v.g; if (k) { k.t += dt; if (k.t > k.len + .5) this.talk = null; } const m = this.mouth(dt), all = this.cast(), sp = k && k.p; for (const p of all) { p.jaw = p === sp ? m : 0; p.look = null; p.b.look = null; }
    // nobody is speaking, or somebody who is not here: eyes go to the letter, the owl, or the middle of it all
    if (this.on && !sp) { const pp = v.extras.paper, rd = pp && this.who(this.reader); if (pp) pp.getWorldPosition(this.sheet = this.sheet || new THREE.Vector3()); const o = v.extras.post && v.extras.owl.root, F = (this.rest = this.rest || new THREE.Vector3()); if (rd) rd.head(F); else if (o) F.copy(o.position).setY(o.position.y + .45); else F.copy(this.focus); for (const p of all) p.look = p.b.look = p === rd ? this.sheet : F; }
    // an egg, or who was in it, is looked at before anybody else
    const eg = this.on && v.nest && v.nest.focus(); if (eg) for (const p of all) p.look = p.b.look = eg;
    if (!sp || g.fighting() || eg) return; sp.head(A); const to = this.who(this.last), near = all.filter((p) => p !== sp); let L = to && to !== sp && all.includes(to) ? to : null; if (!L) { let d = 99; for (const p of near) { p.head(B); const e = B.distanceTo(A); if (e < d) { d = e; L = p; } } }
    const sc = this.on, far = sc ? 14 : 7; for (const p of near) { p.head(B); if (B.distanceTo(A) > far) continue; p.look = (p.eye = p.eye || new THREE.Vector3()).copy(A); if (sc || !this.moving(p)) p.b.look = p.look; } if (L) { L.head(B); if (B.distanceTo(A) < far) { sp.look = (sp.eye = sp.eye || new THREE.Vector3()).copy(B); if (sc || !this.moving(sp)) sp.b.look = sp.look; } }
  }
  moving(p) { const h = this.v.g.s.heroes[p.id]; return h && Math.hypot(h.vx, h.vz) > 2.2; }
  // ---- the camera
  start(e) {
    const s = this.v.g.s.scene, C = this.v.castle && this.v.castle.on ? this.v.castle : null; this.on = true; this.n = -1; this.run = 0; this.kind = ''; this.plan = (this.v.g.def.beats[this.v.g.s.beat.i] || {}).shots || {}; this.axis = s.spot[3]; this.focus = new THREE.Vector3(s.spot[0], s.spot[1] + 1.2, s.spot[2]); this.lines = s.lines; this.t = 0; if (C) { this.plan = C.o.shots; this.axis = 0; this.focus.set(0, 1.2, 0); } this.v.cam.shot = { update: (cam, dt) => this.frame(cam, dt) }; this.pending = this.plan.open || 'open'; { const q = this.v.screen.bloom; if (q) { this.bl = q.strength; q.strength *= .5; } } this.v.screen.blurOk !== false && this.v.screen.focus && (this.v.screen.focus.enabled = true);
  }
  stop() { if (!this.on) return; this.on = false; this.v.cam.shot = null; this.v.cam.cut(); if (this.v.screen.focus) this.v.screen.focus.enabled = false; if (this.v.screen.bloom && this.bl) this.v.screen.bloom.strength = this.bl; }
  // which picture this line wants
  cut(e) {
    this.n++; const pl = this.v.extras.beat && this.v.extras.beat.letter; if (pl) { if (this.n === pl[0]) { this.reader = pl[2] || 'vanessa'; this.v.extras.letter(true, this.reader); } if (this.n === pl[1] + 1) this.v.extras.letter(false, this.reader); } const id = e.id, own = this.plan[id] || this.plan[this.n], who = this.v.speaker(id), p = this.who(who), here = p && this.cast().includes(p), last = this.n === this.lines.length - 1; let k = own; if (!k) {
      if (this.n === 0 && e.len < 2.4 && this.t < 6) return; if (!here) k = ['group', 'close:' + (this.reader || 'vanessa'), 'two', 'group'][this.voices = ((this.voices ?? -1) + 1) % 4]; else if (last && this.lines.length > 3) k = 'close'; else if (e.len < 1.5 && this.sees(p) && this.run < 2) { this.run++; return; } else if (this.run >= 2) k = 'group'; else k = this.n % 3 === 1 ? 'over' : 'medium'; } this.pending = k; this.half = !own && here && e.len > 5.2 ? e.len * .56 : 0; this.lineT = 0; this.target = here ? who : ''; }
  sees(p) { if (!this.shot || !p) return false; p.head(A); const c = this.v.cam3; A.project(c); return Math.abs(A.x) < .8 && Math.abs(A.y) < .8 && A.z < 1; }
  set(k) {
    // a shot of its own: eye and look as [to the side, up, forward] from the middle of the scene; with: 'somebody' goes along beside them
    if (typeof k === 'object') { if (k.in && this.v.castle && this.v.castle.on) this.v.castle.place(k.in); this.next = k.next || null; this.track = k.track || null; const F = this.focus, c = Math.cos(this.axis), q = Math.sin(this.axis), P = ([a, u, f]) => new THREE.Vector3(F.x + a * c + f * q, F.y - 1.2 + u, F.z - a * q + f * c), pos = P(k.eye), look = P(k.look || k.eye); this.shot = { pos, look, fov: k.fov || 36, push: k.push ?? .035, mark: k.mark ? P(k.mark) : look, cost: 0, off: k.off, with: k.with }; this.kind = 'own'; this.st = 0; this.run = 0; this.drift = [Math.random() * 6, Math.random() * 6]; if (this.v.screen.focus) { const u = this.v.screen.focus.uniforms; u.focus.value = pos.distanceTo(this.shot.mark); u.aperture.value = .0004 * (k.blur ?? 1); u.maxblur.value = .0045; } return; }
    this.track = this.next = null; const [kind, name] = k.split(':'), all = this.cast(), P = (id) => this.who(id), sp = P(name) || P(this.target), F = this.focus; let s = null;
    if (kind === 'owl' && this.v.extras.post) { const r = this.v.extras.owl.root, H = this.v.extras.post.to.clone(); H.y += .42; s = this.single(H, Math.atan2(this.focus.x - H.x, this.focus.z - H.z) || r.rotation.y, 30, .95, null); } else if (kind === 'open' || kind === 'wide') s = this.fit(all, this.axis + Math.PI + this.side * .62, 40, .55, 1.5, F); else if (kind === 'group' || !sp) s = this.fit(all, this.axis - this.side * .42, 34, .25, 1.25, null);
    else if (kind === 'two') s = this.fit(this.pair(sp, all), this.axis - this.side * .5, 32, .3, 1.1, null);
    else { sp.head(A); const L = this.pair(sp, all)[1]; if (L) L.head(B); else B.copy(F); let f = Math.atan2(B.x - A.x, B.z - A.z); { const own = sp.b ? sp.b.root.rotation.y : f; f = own + Math.max(-.9, Math.min(.9, wrap(f - own))) * (sp.id === this.target ? 1 : 0); } const close = kind === 'close', H = sp.b ? sp.b.height : .6; if (kind === 'over' && L) { const s2 = this.over(A.clone(), B.clone()); if (s2) s = s2; } if (!s) s = this.single(A.clone(), f, close ? 27 : 31, (close ? .5 : .98) * (.62 + .22 * H), sp); }
    this.shot = s; this.kind = kind; this.st = 0; this.run = kind === 'medium' || kind === 'close' || kind === 'over' ? this.run + 1 : 0; const c = s.pos; this.drift = [Math.random() * 6, Math.random() * 6]; if (this.v.screen.focus) { const u = this.v.screen.focus.uniforms, d = c.distanceTo(s.mark || s.look); u.focus.value = d; u.aperture.value = d < 4 ? .0011 : .00022; u.maxblur.value = d < 4 ? .0075 : .004; }
  }
  pair(sp, all) { sp.head(A); const to = this.who(this.last); if (to && to !== sp && all.includes(to)) return [sp, to]; let L = null, d = 99; for (const p of all) if (p !== sp) { p.head(B); const e = B.distanceTo(A); if (e < d) { d = e; L = p; } } return L ? [sp, L] : [sp]; }
  // how bad a place for the camera is: walls, faces in the way, crossing over to the other side
  cost(pos, aim, but) {
    const g = this.v.g; let c = 0; if (inside(g, pos.x, pos.y, pos.z) || behind(g, aim, pos.x, pos.y, pos.z)) c += 20; for (let i = 1; i < 10; i++) { D.lerpVectors(pos, aim, i / 10); if (inside(g, D.x, D.y, D.z)) { c += 12; break; } } const gy = g.world.height(pos.x, pos.z); if (pos.y < gy + .35) c += 8;
    for (const p of this.cast()) { p.head(D); const h = p.b.height; const ex = D.x - pos.x, ez = D.z - pos.z, d = Math.hypot(ex, ez), ax = aim.x - pos.x, az = aim.z - pos.z, l = Math.hypot(ax, az) || 1, t = (ex * ax + ez * az) / l, off = Math.abs(ex * az - ez * ax) / l; if (d < .75) c += 9; if (but.includes(p)) continue; if (t > .1 && t < l - .3 && off < .42 && pos.y + (aim.y - pos.y) * t / l < D.y + .25) c += 5; if (t > .1 && t < 1.1 && off < 1) c += 2.5; } return c;
  }
  single(H, f, fov, tall, p) {
    const d0 = tall / 2 / Math.tan(fov * RAD / 2); let best = null, bc = 1e9; for (const s of [1, -1]) for (const a of [.5, .72, .3, .95, 1.25]) for (const k of [1, 1.22]) { const an = f + a * s * this.side, d = d0 * k, pos = new THREE.Vector3(H.x + Math.sin(an) * d, H.y - .02, H.z + Math.cos(an) * d); const c = this.cost(pos, H, [p]) + (s < 0 ? 2.2 : 0) + Math.abs(a - .5) * 1.4 + (k - 1) * 3; if (c < bc) { bc = c; best = { pos, an, s }; } }
    // room in front of the face, and eyes a third of the way down
    const r = best.an + Math.PI / 2, w = tall * .16 * -Math.sign(Math.sin(best.an - f)), look = new THREE.Vector3(H.x + Math.sin(r) * w, H.y - tall * .14, H.z + Math.cos(r) * w); best.pos.y = Math.max(best.pos.y, this.v.g.world.height(best.pos.x, best.pos.z) + .45); return { pos: best.pos, look, fov, push: .035, mark: H, cost: bc };
  }
  over(a, b) {      // the speaker, past the shoulder of whoever listens
    const dx = a.x - b.x, dz = a.z - b.z, l = Math.hypot(dx, dz); if (l < 1.1 || l > 5) return null; const ux = dx / l, uz = dz / l; let best = null, bc = 9; for (const s of [this.side, -this.side]) for (const o of [.5, .7]) { const pos = new THREE.Vector3(b.x - ux * 1.05 + uz * s * o, Math.max(b.y + .1, a.y - .25), b.z - uz * 1.05 - ux * s * o), c = this.cost(pos, a, this.cast().filter((p) => p.head(D).distanceTo(b) < .2 || D.distanceTo(a) < .2)) + (s !== this.side ? 1.5 : 0); if (c < bc) { bc = c; best = pos; } } if (!best) return null; return { pos: best, look: a.clone().lerp(b, .16).setY(a.y - .12), fov: 30, push: .03, mark: a };
  }
  // several people at once: stand back until everybody fits
  fit(all, yaw, fov, up, room, also) {
    const g_ = this.v.g, P = []; for (const p of all) { p.head(A); P.push(A.clone().setY(A.y + .22)); P.push(A.clone().setY(Math.max(A.y - p.b.height * .5, A.y - .9))); } if (also) P.push(also.clone()); const c = new THREE.Vector3(); for (const p of P) c.add(p); c.divideScalar(P.length); const asp = this.v.cam3.aspect, tv = Math.tan(fov * RAD / 2) * .84, th = tv * asp; let best = null, bc = 1e9;
    for (const da of [0, .3, -.3, .65, -.65, 1.1]) { const y = yaw + da, dx = Math.sin(y), dz = Math.cos(y); let d = 2; for (const p of P) { const rx = p.x - c.x, rz = p.z - c.z, along = rx * dx + rz * dz, si = Math.abs(rx * dz - rz * dx), ve = Math.abs(p.y - c.y); d = Math.max(d, along + (si + .3 * room) / th, along + (ve + .12 * room) / tv); } const pos = new THREE.Vector3(c.x + dx * d, c.y + up, c.z + dz * d); pos.y = Math.max(pos.y, this.v.g.world.height(pos.x, pos.z) + .5); let q = this.cost(pos, c, all) + Math.abs(da) * 2; for (const p of all) { p.head(D); D.y -= p.b.height * .38; const e = D.clone(); for (let i = 1; i < 12; i++) { D.lerpVectors(pos, e, i / 12); if (inside(this.v.g, D.x, D.y, D.z)) { q += 2.5; break; } } } if (q < bc) { bc = q; best = pos; } }
    if ((g_.world.rooms || []).length) { let k = 1; for (; k > .3; k -= .05) { D.lerpVectors(c, best, k); if (!behind(g_, c, D.x, D.y, D.z)) break; } if (k < 1) { best = D.clone(); fov = Math.min(64, 2 * Math.atan(Math.tan(fov * RAD / 2) / k) / RAD); } }   // no room to stand back: look wider instead
    return { pos: best, look: c, fov, push: .02, mark: null };
  }
  // called while a scene has the camera
  frame(cam, dt) {
    this.t += dt; this.lineT = (this.lineT || 0) + dt; if (this.half && this.lineT > this.half) { this.half = 0; const sp = this.who(this.target), L = sp && this.pair(sp, this.cast())[1]; if (L) { this.target = L.id; this.pending = 'medium'; } } if (this.next && this.st > this.next[0]) this.pending = this.next[1]; if (this.pending) { this.set(this.pending); this.pending = ''; }   // a shot may name the one after it: next: [seconds, shot]
    const s = this.shot; if (!s) return false; this.st += dt; const k = 1 - Math.min(.14, s.push * this.st * .55), n = this.st, w = .006 * s.pos.distanceTo(s.look) * .5, c = this.v.cam3; c.position.lerpVectors(s.look, s.pos, k); c.position.x += Math.sin(n * .7 + this.drift[0]) * w; c.position.y += Math.sin(n * .9 + this.drift[1]) * w; const W = s.with && this.who(s.with); if (W) { D.set(W.x, W.y, W.z); c.position.add(D); A.copy(s.look).add(D); c.lookAt(A); cam.fov = s.fov; return true; } if (this.track) { const p = this.who(this.track); if (p) { p.head(A).add(D.set(...(s.off || [0, 0, 0]))); if (s.st0) s.look.lerp(A, Math.min(1, dt * 3)); else { s.st0 = 1; s.look.copy(A); } if (this.v.screen.focus) this.v.screen.focus.uniforms.focus.value = s.pos.distanceTo(s.look); } } c.lookAt(s.look); cam.fov = s.fov; return true;
  }
}
