// The gray lab: one flat field with one of everything, for trying each action and for the tests. Not part of the story.
import { chapter } from '../sim/chapter.js';
const plan = { id: 'lab', name: 'The lab', beats: [{ k: 'explore' }], checkpoints: [0], learn: [], knownAtStart: ['dash', 'spark', 'frost', 'slam', 'lift', 'icePath', 'littleSun', 'windRun', 'iceBlock', 'allTogether', 'upYouGo', 'comet', 'cloud', 'forge', 'skate', 'stay', 'holdHands', 'gale', 'greatFlame', 'greatFreeze', 'mightyPush'] };
export const SPOTS = { bramble: 12, web: 20, boulder: 28, falls: 36, drip: 44, lamp: 52, lever: 60, crate: 68, plate: 76, ledge: 90, knot: 104, berry: 112 };
export default chapter('lab', (c) => {
  c.look('woods-day'); c.route([[0, 0, 0, 12], [0, 70, 0, 12], [0, 140, 0, 12]], { kind: 'wall', rise: 3, from: 1, to: 6 }); c.shape((x, z, n) => (n.off < 13 ? 0 : undefined));
  for (const [k, d] of Object.entries(SPOTS)) { const p = c.at(d, 5); if (k === 'ledge') { const t = c.at(d, 9); c.box(t, 2, 5, 2, { see: 'stone' }); c.part(k, k, p, { tx: t.x, ty: 5, tz: t.z }); } else c.part(k, k, p); }
  c.beat({ k: 'explore', d: 0, done: () => false }); c.blocks = [{ id: 'stone1', x: c.at(76, -4).x, z: c.at(76, -4).z }]; c.start = c.at(4);
}, plan);
