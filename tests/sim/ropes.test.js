// Every rope, vine and ladder in the game: whoever pushes straight on gets up, whoever they are.
import test from 'node:test'; import assert from 'node:assert/strict'; import { Game, blank } from '../../src/sim/sim.js'; import { READY, load } from '../../src/chapters/index.js';
test('whoever pushes straight up a rope arrives at the top', async () => {
  const bad = []; let n = 0;
  for (const id of READY) { const ch = await load(id), W = new Game(ch, {}); for (const [q, v0] of W.world.volumes.entries()) { if (v0.k !== 'climb') continue; n++; let ok = 0, best = '';
    // the rope belongs to one moment of the chapter: it has to work in the one it is made for
    const near = W.world.progress(v0.x, v0.z, -1, v0.y).d, B = W.def.beats, at = B.map((b, i) => i).filter((i) => (B[i].d ?? 0) <= near + 14 && ((B[i + 1] || {}).d ?? 1e9) >= near - 14);
    for (const i of at) { for (const who of ['joshua', 'michael']) { ok = 0; const g = new Game(ch, { diff: 'medium', seed: 1 }), v = g.world.volumes[q]; if (i) g.jump(i); if (v.when) g.s.parts[v.when[0]].st = v.when[1]; g.step([{ ...blank(), pick: who }]); const h = g.leader(); g.place(v.x, v.y + .1, v.z, v.yaw); for (let t = 0; t < 60 * (3 + (v.top - v.y) / 3) && !ok; t++) { if (v.when) g.s.parts[v.when[0]].st = v.when[1]; g.step([{ ...blank(), mx: Math.sin(v.yaw), mz: Math.cos(v.yaw), skip: t % 9 < 3 ? 1 : 0 }]); if (h.on && h.y > v.top - .7) ok = 1; } best = `${id} ${q} ${who} at ${h.y.toFixed(1)} of ${v.top.toFixed(1)}`; if (!ok) break; } if (ok) break; }
    if (!ok) bad.push(best || `${id} ${q}`); } }
  assert.ok(n > 12, n + ' ropes'); assert.deepEqual(bad, []);
});
