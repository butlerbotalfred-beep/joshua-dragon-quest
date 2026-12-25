// Copies the plan's data into the game as one module, so that the browser and Node read exactly the same thing.
//   npm run data            writes data/all.js
//   npm run data -- --check fails if data/all.js is not what the plan says
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), from = path.join(root, 'docs/longform/data');
const all = {};
for (const f of ['chapters', 'script', 'tuning', 'foes', 'keepsakes', 'lessons', 'lines', 'looks', 'lantern-song', 'voices', 'trials']) all[f.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = JSON.parse(fs.readFileSync(path.join(from, f + '.json'), 'utf8'));
// stage business in round brackets is never shown or spoken
for (const s of all.script) for (const l of s.lines || []) if (l.text) l.text = l.text.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
const text = '// Made by `npm run data` from docs/longform/data. Never edited by hand.\n' + Object.entries(all).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n') + '\n';
const out = path.join(root, 'data/all.js');
if (process.argv.includes('--check')) { if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== text) { console.error('data/all.js is stale: run npm run data'); process.exit(1); } }
else { fs.writeFileSync(out, text); console.log('data/all.js', (text.length / 1024).toFixed(0) + ' KB'); }
