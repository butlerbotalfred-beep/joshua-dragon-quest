// What is hidden in every chapter, written down for the map and the Keeper's lantern: npm run secrets
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { load, READY } from '../src/chapters/index.js'; import { Game, ORDER } from '../src/sim/sim.js';
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/secrets.js');
// two stones have a name of their own in the world
const TALE = { 'stone-lantern': 'lantern', gargoylestone: 'gargoyle' };
export async function secrets() {
  const out = {}; for (const id of ORDER.filter((q) => READY.includes(q))) { const def = new Game(await load(id), {}).def, o = {}; for (const p of Object.values(def.parts)) { if (p.k === 'berry') o.berry = (o.berry || 0) + 1; if (p.k === 'stone') (o.stone = o.stone || {})[p.id] = TALE[p.id] || p.id; if (p.k === 'treasure') (o.treasure = o.treasure || []).push(p.id); if (p.k === 'friend') (o.friend = o.friend || {})[p.id] = p.name || ''; } if (Object.keys(o).length) out[id] = o; }
  return `// Made by tools/secrets.mjs from the chapters. Do not edit by hand.\nexport const SECRETS = {\n${Object.entries(out).map(([id, o]) => `  '${id}': ${JSON.stringify(o)},`).join('\n')}\n};\n`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { fs.writeFileSync(file, await secrets()); console.log('data/secrets.js written'); }
export { file };
