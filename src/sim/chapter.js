// How a chapter is written down. src/chapters/<id>.js says where things are; data/chapters.json says what happens.
import { World } from './world.js';
import { KINDS } from './parts.js';
import { chapters as DATA, script as SCRIPT, lines as LINES } from '../../data/all.js';
import { maker, seedOf } from '../core/rng.js';
export const planOf = (id) => DATA.find((c) => c.id === id);
export const sceneOf = (id) => SCRIPT.find((s) => s.id === id);
export const lineText = (id) => { const s = sceneOf(id.slice(0, id.lastIndexOf('-'))); return s && s.lines.find((l) => l.id === id); };

export function chapter(id, write, plan = null) {
  return { id, make() {
    const data = plan || planOf(id); if (!data) throw Error('no plan for chapter ' + id);
    const w = new World(), later = []; w.fall = 14;
    const c = {
      id, data, world: w, parts: {}, plates: [], slots: [], beats: [], extras: [], says: [], dressing: [], views: {}, sets: [], shuts: [], lookId: '', start: null, hooks: [], goals: (LINES.goals[id] || { why: '', steps: [] }), rnd: maker(seedOf(id)),
      route: (pts, opt) => { w.setRoute(pts, opt); return c; }, at: (d, side = 0, up = 0) => { const p = w.at(d, side); p.y += up; return p; }, get length() { return w.length; },
      area: (at, r, o = {}) => { w.area(at.x, at.z, r, o.y ?? at.y, o.soft); return c; }, shape: (f) => { c.shapeFn = f; }, floor: (f) => { w.floorOf = f; },
      solid: (o) => { const s = { k: 'box', yaw: 0, h: 1, surf: 'stone', ...o }; later.push(s); return s; },
      box: (at, hx, h, hz, o = {}) => c.solid({ x: at.x, z: at.z, y: o.y ?? at.fy, yaw: at.yaw || 0, hx, hz, h, ...o }),
      cyl: (at, r, h, o = {}) => c.solid({ k: 'cyl', x: at.x, z: at.z, y: o.y ?? at.fy, r, h, ...o }),
      ramp: (at, hx, h, hz, o = {}) => c.solid({ k: 'ramp', x: at.x, z: at.z, y: o.y ?? at.fy, yaw: at.yaw || 0, hx, hz, h, ...o }),
      // a rising bend round a middle point o: from angle a0 to a1 (0 looks along +z), from height y0 to y1. Pieces overlap a little and rise less than a step
      bend: (m, R, a0, a1, y0, y1, half, o = {}) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(a1 - a0) * R / (o.piece || 1.5), Math.abs(y1 - y0) / .24))), da = (a1 - a0) / n, out = []; for (let i = 0; i < n; i++) { const a = a0 + da * (i + .5), y = y0 + (y1 - y0) * (i + 1) / n; out.push(c.box({ x: m.x + Math.sin(a) * R, z: m.z + Math.cos(a) * R, yaw: a }, Math.abs(da) * (R + half) * .5 + .08, o.h || .5, half, { surf: 'wood', ...o, turn: a, seed: i, y: y - (o.h || .5) })); } return out; },
      water: (at, hx, hz, y, o = {}) => { w.waters.push({ x: at.x, z: at.z, yaw: at.yaw || 0, hx, hz, y, ...o }); },
      climb: (at, y, top, o = {}) => w.volumes.push({ k: 'climb', x: at.x, z: at.z, yaw: at.yaw || 0, y, top, r: 1, ...o }),
      part: (pid, k, at, o = {}) => { if (c.parts[pid]) throw Error('part twice: ' + pid); const p = { id: pid, k, x: at.x, y: o.y ?? at.fy, z: at.z, yaw: at.yaw || 0, ...o }; if (!KINDS[k]) throw Error('no such part ' + k); c.parts[pid] = p; if (k === 'bond') p.clock = p.clock ?? true; if (k === 'plate') c.plates.push(p); if (k === 'slot') { p.r = p.r || KINDS.slot.r; c.slots.push(p); } return p; },
      // a gate stands right across the way: a part, and a wall that is there until it opens
      gate: (pid, k, d, o = {}) => { const at = w.at(d, o.side || 0); const p = c.part(pid, k, at, o); const shut = o.shut || ['shut', 'burning', 'breaking', 'flowing', 'wet', 'whole', 'up']; if (!o.side && !o.loose) c.shuts.push({ id: pid, d, shut, only: o.only }); later.push({ k: 'box', x: at.x, z: at.z, yaw: at.yaw, hx: o.wide || at.w + 5, hz: o.thick || .7, h: o.high || 6, when: [pid, ...shut], see: false, surf: 'wood', only: o.only }); return p; },
      beat: (o) => { c.beats.push(o); return c; },
      say: (d, scene, a = 1, b = a) => { const l = []; for (let i = a; i <= b; i++) l.push(`${scene}-${String(i).padStart(2, '0')}`); c.says.push({ d, l }); }, lines: (scene, a = 1, b = a) => { const l = []; for (let i = a; i <= b; i++) l.push(`${scene}-${String(i).padStart(2, '0')}`); return l; },
      // trees along the way, standing where nobody has to walk: o.r how thick, o.near and o.far how far from the edge
      trees: (from, to, o = {}) => { const r = maker(seedOf(id + from + (o.see || ''))), R = (a, b) => a + (b - a) * r(), step = o.step || 5, put = c.treeList = c.treeList || []; for (let d = from; d < to; d += step) for (const side of [-1, 1]) { const th = R(...(o.r || [1.5, 2.6])), p = w.at(d + R(-step, step) * .5, 0), e = (o.near ?? .8) + th * 1.45 + Math.pow(r(), 1.6) * ((o.far ?? 22) - (o.near ?? .8)), q = w.at(p.d, side * (p.w + e)); if (put.some((t) => Math.hypot(t.x - q.x, t.z - q.z) < (t.r + th) * (o.gap ?? 1.5)) || (o.clear || []).some(([a, b]) => p.d > a && p.d < b)) continue; const s = c.solid({ k: 'cyl', x: q.x, z: q.z, r: th, h: o.h || 14, sink: .3, see: o.see || 'redwood', seed: put.length, tall: o.tall, hue: o.hue, surf: 'wood', tree: 1 }); put.push(s); } },
      // on a road with nothing beside it a foe keeps to the middle, until somebody throws it off
      keepOn: (g, f) => { if (f.cracked && f.cracked.t < .1 || f.st === 'strike' || Math.hypot(f.vx, f.vz) > 4.2 || f.held > 0) return; const p = w.progress(f.x, f.z, -1, f.y), q = w.at(p.d), v = (f.x - q.x) * -Math.cos(q.yaw) + (f.z - q.z) * Math.sin(q.yaw), m = q.w - f.r * .6; if (Math.abs(v) > m && Math.abs(v) < q.w + .4) { const e = Math.abs(v) - m, k = Math.sign(v); f.x += Math.cos(q.yaw) * e * k; f.z -= Math.sin(q.yaw) * e * k; } },
      dress: (k, o = {}) => { c.dressing.push({ k, ...o }); }, look: (x) => { c.lookId = x; }, view: (n, o) => { c.views[n] = o; }, step: (f) => c.hooks.push(f), begin: (at) => { c.start = at; },
    };
    write(c);
    w.build(c.shapeFn, c.margin || 34, seedOf(id) & 255);
    // no tree may stand on the way, however it winds
    for (let i = later.length - 1; i >= 0; i--) if (later[i].tree && w.edge(later[i].x, later[i].z) < later[i].r * 1.2 + .35) later.splice(i, 1);
    for (const s of later) { if (s.y === undefined) s.y = w.height(s.x, s.z) - (s.sink ?? .4); w.solid(s); }
    for (const v of w.waters) if (v.y === undefined) v.y = w.height(v.x, v.z);
    for (const p of Object.values(c.parts)) if (p.y === undefined) p.y = w.height(p.x, p.z);
    c.beats = data.beats.map((b, i) => { const o = c.beats[i] || {}; if (o.k && o.k !== b.k) throw Error(`${id}: beat ${i} is ${b.k} in the plan and ${o.k} in the chapter`); return { ...b, note: b.note || '', i, ...o }; });
    let d = 0; for (const b of c.beats) { if (b.d === undefined) b.d = d; d = Math.max(d, b.d); } c.beats.forEach((b, i) => { if ((b.k === 'walk' || b.k === 'climb') && b.to === undefined) b.to = c.beats[i + 1] ? Math.max(b.d, c.beats[i + 1].d - (c.beats[i + 1].trig ?? 6)) : w.length - 1; });
    if (!c.start) c.start = w.at(1); c.start.y = c.start.y ?? w.height(c.start.x, c.start.z);
    c.checkpoints = data.checkpoints || [0]; return c; } };
}
