// Prints the chapter tables of 03-structure.md from places/*.md and data/chapters.json. node tools/make-structure.mjs
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const all = JSON.parse(fs.readFileSync(path.join(root, 'data/chapters.json'), 'utf8')), ch = all.chapters || all;
const text = fs.readdirSync(path.join(root, 'places')).map(f => fs.readFileSync(path.join(root, 'places', f), 'utf8')).join('\n');
const idea = {}; for (const m of text.matchAll(/^## (?:Side adventure )?([\w.]+)[ .:]+([^\n]+)\n+\*\*Idea\.\*\* ([^\n]+)/gm)) idea[m[1].replace(/\.$/, '').toLowerCase()] = m[3];
Object.assign(idea, { s1: 'You are the Great Bear, eight meters tall, leaving honey on nineteen doorsteps without being noticed.', s2: 'You are Button the owl. The valley at night from above, and one letter left to deliver.', s3: 'You are the smallest clinker, rolling up eleven cousins before bedtime.', s4: 'You are the Yeti, with a rake. No words on the screen at all.', s5: 'You are all four hatchlings, fetching milk past four Hollows in aprons.' });
const N = { dash: 'Lightning Dash', spark: 'Spark', frost: 'Frost', slam: 'Slam', rescue: 'rescue', 'pair-rule': 'one cracks, another breaks', lift: 'Lift and throw', icePath: 'Ice Path', iceBlock: '**Ice Block**', holdHands: 'holding hands', littleSun: 'Little Sun', windRun: 'Wind Run', allTogether: '**All Together**', upYouGo: '**Up You Go**', stay: '"Stay"', comet: '**Comet**', gale: 'Gale, gliding', cloud: '**Cloud**', forge: '**Forge**', greatFlame: 'Great Flame', skate: '**Skate**', greatFreeze: 'Great Freeze', mightyPush: 'Mighty Push' };
const rep = fs.readFileSync(path.join(root, 'tools/plan-report.md'), 'utf8'); const min = {}; for (const m of rep.matchAll(/^\| (\S+) [^|]+\| *([\d.]+) \| *([\d.]+) \| *([\d.]+) \| *([\d.]+) \|/gm)) min[m[1]] = [m[2], m[3], m[4]];
const missing = [];
const row = c => { const i = idea[c.id.toLowerCase()]; if (!i) missing.push(c.id); const n = k => c.beats.filter(b => b.k === k).length; return `| **${c.id}** ${c.name} | ${i || ''} | ${(c.learn || []).map(x => N[x] || x).join(', ')} | ${n('fight') || ''} | ${n('puzzle') || ''} | ${min[c.id]?.[1] ?? ''} |`; };
const P = { 0: 'Prologue', 1: 'Place 1: The Great Woods', 2: 'Place 2: Treetop Canopy', 3: 'Place 3: Scorched Caverns', 4: 'Place 4: Frostpeak', 5: 'Place 5: The Craglands', 6: 'Place 6: Beneath the castle', 7: 'Place 7: The festival', s: 'Side adventures' };
let last = ''; const out = [];
for (const c of ch) { const g = c.side ? 's' : c.id[0]; if (g !== last) { last = g; out.push('', `### ${P[g]}`, '', '| Chapter | The idea | New | Fights | Puzzles | Min |', '| --- | --- | --- | ---: | ---: | ---: |'); } out.push(row(c)); }
console.log(out.join('\n').trim()); if (missing.length) console.error('no idea line for', missing.join(' '));
