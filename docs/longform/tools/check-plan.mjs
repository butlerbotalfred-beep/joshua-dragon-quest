#!/usr/bin/env node
// Checks the long-form blueprint against itself. No dependencies.
//   node docs/longform/tools/check-plan.mjs            report to the screen, exit 1 on any error
//   node docs/longform/tools/check-plan.mjs --write    also writes data/chapters.json, data/script.json and tools/plan-report.md
// The minutes it prints are an estimate from a model (see TIME below), not a playtest.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const list = (dir, ext) => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith(ext)).sort();

const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);

const tuning = json('data/tuning.json');
const foes = json('data/foes.json');
const keepsakes = json('data/keepsakes.json').keepsakes;
const lines = json('data/lines.json');

// ---------- chapters ----------
const chapters = [];
for (const f of list('places', '.md')) {
  for (const m of read('places/' + f).matchAll(/```json\n([\s\S]*?)\n```/g)) {
    try { chapters.push({ file: f, ...JSON.parse(m[1]) }); }
    catch (e) { err(`${f}: a data block does not parse (${e.message})`); }
  }
}
const main = chapters.filter(c => !c.side), side = chapters.filter(c => c.side);
const order = Object.fromEntries(chapters.map((c, i) => [c.id, i]));
if (main.length !== 48) err(`expected 48 main chapters, found ${main.length}`);
if (side.length !== 5) err(`expected 5 side adventures, found ${side.length}`);

// ---------- script ----------
const script = {};
for (const f of list('script', '.md')) {
  let cur = null;
  for (const raw of read('script/' + f).split('\n')) {
    const line = raw.trimEnd();
    let m;
    if ((m = line.match(/^### (\S+) · (.+)$/))) {
      const [kind, ...title] = f === 'barks.md' ? ['bark', m[2]] : m[2].split(' · ');
      cur = { id: m[1], kind, title: title.join(' · '), file: f, lines: [], notes: [] };
      if (script[cur.id]) err(`script id ${cur.id} is used twice`);
      script[cur.id] = cur;
    } else if (/^(---|## |# )/.test(line)) cur = null;
    else if (cur && line.startsWith('> ')) cur.notes.push({ at: cur.lines.length, text: line.slice(2).replace(/\s*\{\w+\}/g, ''), tags: [...line.matchAll(/\{(\w+)\}/g)].map(t => t[1]) });
    else if (cur && line.startsWith('|')) continue;
    else if (cur && (m = line.match(/^([A-Z][A-Z' ]+?)(?: \[([^\]]+)\])?(?: \(([^)]*)\))?: (.+)$/))) {
      const tags = [...m[4].matchAll(/\{(\w+)\}/g)].map(t => t[1]);
      cur.lines.push({
        id: `${cur.id}-${String(cur.lines.length + 1).padStart(2, '0')}`,
        who: m[1], choice: m[2] || undefined, how: m[3] || undefined,
        text: m[4].replace(/\s*\{\w+\}/g, ''), tags: tags.length ? tags : undefined
      });
    } else if (cur && line.trim()) warn(`${f} ${cur.id}: cannot read "${line.slice(0, 60)}"`);
  }
}

// ---------- rules for chapters ----------
const HEROES = ['joshua', 'daniel', 'vanessa', 'michael'];
const learnedAt = { dash: '0', spark: '0', frost: '0', slam: '0', rescue: '0', 'pair-rule': '0' };
for (const c of chapters) for (const l of c.learn) learnedAt[l] ??= c.id;
const own = { crawl: '0', break: '0' };            // things a hero can always do
const place = {}; const kindSeen = {}; const firstFoe = {}; const twists = {};
const STAGE = ['learn', 'practice', 'press', 'mix'];
let berries = 0; const stones = [], friends = [], found = [];

for (const c of chapters) {
  if (!c.side) for (const h of HEROES) if (!c.jobs?.[h]) err(`${c.id}: ${h} has no job`);
  if (!lines.goals[c.id]) err(`${c.id}: no goal text`);
  if (c.id !== '0' && !c.side && !lines.recaps[c.id]) err(`${c.id}: no "last time" line`);
  c.beats.forEach((b, i) => {
    const at = `${c.id} beat ${i + 1} (${b.k}${b.kind ? ' ' + b.kind : ''})`;
    for (const n of b.needs || []) {
      const l = learnedAt[n] ?? own[n];
      if (l === undefined) err(`${at}: needs "${n}", which is never learned`);
      else if (order[l] > order[c.id]) err(`${at}: needs "${n}", learned later in ${l}`);
    }
    if (['scene', 'talk', 'rest'].includes(b.k)) {
      if (!script[b.id]) err(`${at}: scene ${b.id} has no script`);
      if (!lines.skips[b.id] && b.k !== 'rest') err(`${at}: scene ${b.id} has no skip line`);
    }
    if (b.k === 'puzzle') {
      if ((b.hints || []).length < 2) err(`${at}: needs at least two hints`);
      if (c.side) return;
      const before = kindSeen[b.kind] ??= new Set();
      const s = STAGE.indexOf(b.stage);
      if (s < 0) err(`${at}: unknown stage ${b.stage}`);
      if (s > 0 && !before.has('learn')) err(`${at}: "${b.kind}" used at ${b.stage} before it is taught`);
      if (s > 1 && !before.has('practice')) err(`${at}: "${b.kind}" used at ${b.stage} before it is practiced`);
      before.add(b.stage);
    }
    if (b.k === 'fight') {
      if (!b.twist) err(`${at}: no twist`);
      const t = `${c.place}:${b.twist}`; if (twists[t]) err(`${at}: twist repeated in ${twists[t]}`); twists[t] = c.id;
    }
    for (const f of Object.keys(b.foes || {})) { if (!foes[f]) err(`${at}: unknown foe ${f}`); firstFoe[f] ??= c.id; }
  });
  for (const e of c.extras || []) {
    if (e.k === 'berries') berries += e.n;
    if (e.k === 'stone') { stones.push(e.id); if (!script['t.' + e.id]) err(`${c.id}: stone ${e.id} has no tale`); }
    if (e.k === 'friend') friends.push(e.id);
    if (e.k === 'keepsake') { found.push(e.id); const k = keepsakes.find(k => k.id === e.id); if (!k) err(`${c.id}: keepsake ${e.id} is not in keepsakes.json`); else if (k.in !== c.id) err(`keepsake ${e.id}: file says ${k.in}, chapter says ${c.id}`); }
  }
  (place[c.side ? 'side adventures' : c.place] ??= []).push(c);
}
for (const [f, d] of Object.entries(foes)) {
  if (firstFoe[f] && firstFoe[f] !== d.first) err(`foe ${f}: file says first in ${d.first}, chapters say ${firstFoe[f]}`);
}
if (berries !== 100) err(`gold berries: ${berries}, should be 100`);
if (stones.length !== 18) err(`memory stones: ${stones.length}, should be 18`);
if (found.length !== 24 || keepsakes.length !== 24) err(`keepsakes: ${found.length} placed, ${keepsakes.length} defined, should be 24`);
for (const h of HEROES) { const n = keepsakes.filter(k => k.hero === h).length; if (n !== 6) err(`${h} has ${n} keepsakes, should be 6`); }

// ---------- rules for the script ----------
const BANNED = /\b(curse[ds]?|demons?|devils?|imps?|witch(es)?|ghosts?|spirits?|gods?|pray(s|ed|er)?|damn(ed)?|hell|kill(s|ed|ing)?|die[sd]?|dying|dead|death)\b/i;
const BRITISH = /\b(colour\w*|favourite\w*|neighbour\w*|honour\w*|vigour|armour\w*|humour|behaviour|harbour|grey|metres?|centre\w*|mum|mummy|whilst|draught\w*|plough\w*|practis\w+|cosy|travell\w+|kerb|tyres?|rubbish|fortnight|queue|biscuits?|jumper|storeys?|learnt|burnt|leapt|dreamt|towards|\w+ise[ds]?(?<!(?:wise|rise|noise|promise|surprise|exercise|raise|praise|otherwise|disguise|precise|paradise|bruise|cruise|likewise|advise|noise|poise|sunrise|arise|raises?|promised|promises|surprised|surprises|noises|raised|rises|praised|bruised|bruises)))\b/;
const okBritish = new Set(['BISCUIT', 'autumn', 'Biscuit', 'biscuit']);
const LONG = 24;
const ENDINGS = ['7.1L', '7.1T', '7.1H'];
const inPlay = s => s.kind === 'bark' || s.kind === 'tale' || s.kind === 'play' && (order[s.id] !== undefined || order[s.id.slice(0, -1)] !== undefined) || s.id === 'i6' || ENDINGS.includes(s.id);
for (const id of [...ENDINGS, 'i6']) if (!script[id]) err(`script ${id} is missing`);
const wanted = new Set(chapters.flatMap(c => c.beats.filter(b => b.id && ['scene', 'talk', 'rest'].includes(b.k)).map(b => b.id)));
const all = [];
for (const s of Object.values(script)) {
  if (!wanted.has(s.id) && !inPlay(s)) err(`script ${s.id} is not used by any chapter`);
  for (const l of s.lines) {
    all.push({ ...l, scene: s.id });
    const b = l.text.match(BANNED); if (b) err(`${l.id}: banned word "${b[0]}"`);
    const u = l.text.match(BRITISH); if (u && !okBritish.has(u[0])) warn(`${l.id}: British spelling "${u[0]}"`);
    for (const sent of l.text.split(/(?<=[.!?])\s+/)) if (sent.split(/\s+/).length > LONG && l.who !== 'NARRATOR') warn(`${l.id}: ${sent.split(/\s+/).length}-word sentence`);
  }
}
const tagIn = (tag, id) => script[id]?.lines.some(l => l.tags?.includes(tag)) || script[id]?.notes.some(n => n.tags.includes(tag));
const SECRETS = {
  fifth: ['0a', '1.5b', '3.5a', '3.7c', '4.7b', '6.4p', '6.7p', '6.7b', '6.8a', '7.1b'],
  gate: ['0b', '1.5b', '4.4a', '5.35p', '5.35b', '6.1p', '6.4a', '6.7b', '6.8b', '7.1p', '7.1d'],
  bed: ['0b', '1.5b', '2.3a', 'i4', '6.1c', '6.4p', 'i6', '7.1e']
};
for (const [t, ids] of Object.entries(SECRETS)) for (const id of ids) if (!tagIn(t, id)) err(`secret "${t}" is not marked in ${id}`);

// ---------- voices ----------
const speech = {};
for (const l of all) {
  const who = l.who === 'JOSHUA AND DANIEL' ? 'JOSHUA' : l.who === 'ALL FOUR' || l.who === 'MICHAEL AND VANESSA' ? 'MICHAEL' : l.who;
  const s = speech[who] ??= { lines: 0, words: 0, chars: 0 };
  s.lines++; s.words += l.text.split(/\s+/).length; s.chars += Buffer.byteLength(l.text);
}
const spoken = Object.values(lines.recaps); // the Keeper's "last time" lines
speech.KEEPER.lines += spoken.length; speech.KEEPER.words += spoken.join(' ').split(/\s+/).length; speech.KEEPER.chars += Buffer.byteLength(spoken.join(''));
const total = Object.values(speech).reduce((a, s) => ({ lines: a.lines + s.lines, words: a.words + s.words, chars: a.chars + s.chars }), { lines: 0, words: 0, chars: 0 });

// ---------- TIME: an estimate, in seconds, for a first play ----------
const FOUND = 0.65;                                 // share of hidden things a first play finds
const EXTRA = { berries: 14, stone: 45, keepsake: 40, friend: 30 };
const PROFILE = {
  'child, Easy':   { walk: 1.25, puzzle: 1.5,  fight: 1.0,  boss: 0.9,  scene: 1.0,  explore: 1.2, ride: 1.1,  again: 1.06 },
  'family, Medium':{ walk: 1.0,  puzzle: 1.0,  fight: 1.0,  boss: 1.0,  scene: 1.0,  explore: 1.0, ride: 1.0,  again: 1.06 },
  'teen, Hard':    { walk: 0.85, puzzle: 0.75, fight: 1.15, boss: 1.25, scene: 0.95, explore: 0.7, ride: 1.0,  again: 1.10 }
};
const PUZ = { learn: [35, 18], practice: [25, 18], press: [20, 16], mix: [40, 24] };
function seconds(c, p, extras = true) {
  let t = 0;
  for (const b of c.beats) {
    if (b.k === 'walk') t += b.m / 3.2 * p.walk;
    else if (b.k === 'climb') t += b.m / 1.0 * p.walk;
    else if (b.k === 'gate') t += 12 * p.walk;
    else if (b.k === 'talk') t += 6;
    else if (b.k === 'fight') t += (12 + 0.7 * Object.entries(b.foes).reduce((a, [f, n]) => a + foes[f].seconds * n, 0)) * p.fight;
    else if (b.k === 'puzzle') { const [a, s] = PUZ[b.stage]; t += (a + s * b.steps) * p.puzzle; }
    else if (b.k === 'boss') t += b.s * p.boss;
    else if (b.k === 'ride') t += b.s * p.ride;
    else if (b.k === 'explore' || b.k === 'rest') t += b.s * p.explore;
    else t += b.s * p.scene;                         // scene, set
  }
  if (extras) for (const e of c.extras || []) t += EXTRA[e.k] * (e.n || 1) * FOUND * p.explore;
  return t * p.again;
}
const table = chapters.map(c => ({ side: !!c.side, id: c.id, name: c.name, place: c.place, ...Object.fromEntries(Object.entries(PROFILE).map(([n, p]) => [n, seconds(c, p) / 60])), critical: seconds(c, PROFILE['family, Medium'], false) / 60 }));
const sum = (k, side = false) => table.filter(r => r.side === side).reduce((a, r) => a + r[k], 0);
const cols = [...Object.keys(PROFILE), 'critical'];

// ---------- checkpoints: computed, never typed ----------
// A checkpoint is set at the start of a chapter, before every fight, act, ride and set piece, and after every
// puzzle, scene and climb, unless the last one is under 40 seconds old. No gap may pass 200 seconds on Medium.
let worstGap = { s: 0 };
for (const c of chapters) {
  c.checkpoints = [0]; let since = 0;
  c.beats.forEach((b, i) => {
    const prev = c.beats[i - 1];
    if (i && since >= 40 && (['fight', 'boss', 'ride', 'set'].includes(b.k) || ['puzzle', 'scene', 'climb', 'fight', 'boss', 'ride', 'rest', 'explore', 'set'].includes(prev.k))) { c.checkpoints.push(i); since = 0; }
    if (i && b.k === 'boss' && !c.checkpoints.includes(i)) { c.checkpoints.push(i); since = 0; }
    since += seconds({ ...c, beats: [b], extras: [] }, PROFILE['family, Medium']);
    if (since > worstGap.s && b.k !== 'explore') worstGap = { s: since, at: `${c.id} beat ${i + 1}` };
  });
}
if (worstGap.s > 200) warn(`longest gap between checkpoints is ${Math.round(worstGap.s)} s at ${worstGap.at}: the build must add one inside that beat`);

// ---------- counts ----------
const beatCount = {}; let puzzles = 0;
for (const c of main) for (const b of c.beats) { beatCount[b.k] = (beatCount[b.k] || 0) + 1; if (b.k === 'puzzle') puzzles++; }
const foeCount = {}; for (const c of main) for (const b of c.beats) if (b.foes) for (const [f, n] of Object.entries(b.foes)) foeCount[f] = (foeCount[f] || 0) + n;
const mix = {}; for (const c of main) for (const b of c.beats) { const one = { ...c, beats: [b], extras: [] }; mix[b.k] = (mix[b.k] || 0) + seconds(one, PROFILE['family, Medium']) / 60; }

// ---------- report ----------
const f1 = x => x.toFixed(1);
const out = [];
out.push('# What the checker found', '', `Generated by \`tools/check-plan.mjs\`. Minutes are a model, not a playtest.`, '');
out.push(`- ${main.length} main chapters and ${side.length} side adventures, ${beatCount.fight} fights, ${puzzles} puzzles, ${beatCount.boss} guardian and boss acts, ${beatCount.ride} rides, ${beatCount.scene + beatCount.talk} scenes and talks, ${beatCount.rest} places of rest (the story by itself; the side adventures have their own)`);
out.push(`- ${berries} gold berries, ${stones.length} memory stones, ${found.length} keepsakes, ${friends.length} friends`);
out.push(`- ${total.lines} spoken lines, ${total.words} words, ${total.chars} characters`);
out.push(`- Errors: ${errors.length}. Warnings: ${warnings.length}`, '');
out.push('## Minutes by chapter', '', `| Chapter | ${cols.join(' | ')} |`, `| --- | ${cols.map(() => '---:').join(' | ')} |`);
for (const r of table) out.push(`| ${r.id} ${r.name} | ${cols.map(k => f1(r[k])).join(' | ')} |`);
out.push(`| **Main story, hours** | ${cols.map(k => `**${f1(sum(k) / 60)}**`).join(' | ')} |`);
out.push(`| **With all five side adventures, hours** | ${cols.map(k => `**${f1((sum(k) + sum(k, true)) / 60)}**`).join(' | ')} |`, '');
out.push('"critical" is Medium with nothing hidden found.', '');
out.push('## Minutes by place', '', `| Place | ${cols.join(' | ')} |`, `| --- | ${cols.map(() => '---:').join(' | ')} |`);
for (const [p] of Object.entries(place)) out.push(`| ${p} | ${cols.map(k => f1(table.filter(r => (r.side ? 'side adventures' : r.place) === p).reduce((a, r) => a + r[k], 0))).join(' | ')} |`);
out.push('', '## What the time is spent on (family, Medium)', '', '| Beat | Count | Minutes |', '| --- | ---: | ---: |');
for (const [k, v] of Object.entries(mix).sort((a, b) => b[1] - a[1])) out.push(`| ${k} | ${beatCount[k]} | ${f1(v)} |`);
out.push('', '## Foes met', '', '| Foe | First | Number |', '| --- | --- | ---: |');
for (const [k, v] of Object.entries(foeCount)) out.push(`| ${foes[k].name} | ${firstFoe[k]} | ${v} |`);
out.push('', '## Spoken lines', '', '| Voice | Lines | Words | Characters |', '| --- | ---: | ---: | ---: |');
for (const [k, v] of Object.entries(speech).sort((a, b) => b[1].lines - a[1].lines)) out.push(`| ${k} | ${v.lines} | ${v.words} | ${v.chars} |`);
if (errors.length) out.push('', '## Errors', '', ...errors.map(e => '- ' + e));
if (warnings.length) out.push('', '## Warnings', '', ...warnings.map(e => '- ' + e));
console.log(out.join('\n'));

if (process.argv.includes('--write')) {
  fs.writeFileSync(path.join(root, 'tools/plan-report.md'), out.join('\n') + '\n');
  fs.writeFileSync(path.join(root, 'data/chapters.json'), JSON.stringify(chapters.map(({ file, ...c }) => c), null, 1) + '\n');
  fs.writeFileSync(path.join(root, 'data/script.json'), JSON.stringify(Object.values(script).map(({ file, ...s }) => s), null, 1) + '\n');
}
process.exit(errors.length ? 1 : 0);
