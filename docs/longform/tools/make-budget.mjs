// Prints the content budget tables for 10-content-budget.md from the plan's own data. node tools/make-budget.mjs
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
const all = read('chapters.json'); const ch = all.chapters || all; const script = read('script.json');
const names = { meadow: 'Prologue', woods: 'Great Woods', canopy: 'Treetop Canopy', caverns: 'Scorched Caverns', frostpeak: 'Frostpeak', craglands: 'Craglands', beneath: 'Beneath the castle', festival: 'Festival' };
const group = c => c.side ? 'Side adventures' : (c.id === '0' ? 'Prologue' : names[{ 1: 'woods', 2: 'canopy', 3: 'caverns', 4: 'frostpeak', 5: 'craglands', 6: 'beneath', 7: 'festival' }[c.id[0]]]);
const T = new Map(); const col = ['chapters', 'fight', 'puzzle', 'gate', 'boss', 'ride', 'scene', 'explore', 'berries', 'stone', 'keepsake', 'friend', 'checkpoints', 'lines'];
const words = Object.fromEntries(script.map(s => [s.id, s.lines.length]));
for (const c of ch) {
  const g = group(c); if (!T.has(g)) T.set(g, Object.fromEntries(col.map(k => [k, 0]))); const t = T.get(g); t.chapters++;
  for (const b of c.beats) { const k = b.k === 'talk' ? 'scene' : b.k === 'climb' || b.k === 'set' ? 'explore' : b.k; if (k in t) t[k]++; if (b.id && words[b.id]) t.lines += words[b.id]; }
  for (const e of c.extras || []) { if (e.k === 'berries') t.berries += e.n; else if (e.k in t) t[e.k]++; }
  t.checkpoints += c.checkpoints.length;
}
const rows = [...T]; const sum = Object.fromEntries(col.map(k => [k, rows.reduce((a, [, t]) => a + t[k], 0)]));
console.log('| Place | ' + col.join(' | ') + ' |'); console.log('| --- |' + col.map(() => ' ---: |').join(''));
for (const [g, t] of [...rows, ['**All**', sum]]) console.log(`| ${g} | ${col.map(k => t[k]).join(' | ')} |`);
