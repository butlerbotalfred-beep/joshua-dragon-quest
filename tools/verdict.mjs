// npm run verdict      runs all rule tests once and writes down which lines of the plan's list each of them answers
// A line passes only when every test named beside it exists and has passed. What no test answers stays open.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { record, root } from './record.mjs'; import { foes, keepsakes, chapters } from '../data/all.js'; import { READY } from '../src/chapters/index.js';
const A = {
  // each thing that is learned: the tests that show it works; how often the story uses it is counted below
  crawl: ['only the right person opens a gate'], dash: ['only the right person opens a gate', 'dodges and the brace'], spark: ['only the right person opens a gate', 'a stopped pipe is quiet'], frost: ['a stopped pipe is quiet', 'strikes and heavies'], slam: ['only the right person opens a gate', 'six reactions'], lift: ['an ice block and a carried stone'],
  icePath: ['strong gifts', 'Ice Path goes up a wall', 'an ice stair lasts'], iceBlock: ['Together Move iceBlock', 'an ice block and a carried stone'], littleSun: ['strong gifts'], windRun: ['strong gifts', 'on a ride a gap'], upYouGo: ['Together Move upYouGo', 'Up You Go reaches'], stay: ['the floor of the Weighing House'], comet: ['Together Move comet', 'Comet is a run'],
  gale: ['four hatchling gifts', 'holding jump in the air glides'], cloud: ['Together Move cloud'], forge: ['Together Move forge'], holdHands: ['holding hands'], greatFlame: ['four hatchling gifts'], skate: ['Together Move skate'], greatFreeze: ['four hatchling gifts'], mightyPush: ['four hatchling gifts'], allTogether: ['All Together needs a full ring'],
};
const TESTS = {
  ...Object.fromEntries(['shatter', 'comet-tail', 'launch', 'steam', 'soften', 'slide'].map((r) => [`reaction/${r}`, ['six reactions', 'one person cannot set off', 'reactions: a player finishes']])),
  ...Object.fromEntries(Object.keys(foes).map((f) => [`foe/${f}`, [`foe ${f}: warns`, `foe ${f}: one person`, `foe ${f}: a minute`, ...(f === 'ledgeling' ? ['a ledgeling somebody looks at'] : ['every foe warns'])]])),
  ...Object.fromEntries(['bear', 'old-vine', 'golem', 'yeti', 'gargoyle'].map((g) => [`lesson/${g}`, ['every lesson and every keepsake', 'the choice is kept in a save']])),
  ...Object.fromEntries((keepsakes.keepsakes || keepsakes).map((k) => [`keepsake/${k.id}`, ['every lesson and every keepsake', 'one keepsake each']])),
  'save/closings': ['1,000 random closings'], 'save/full': ['a full or blocked place'], 'save/blocked': ['a full or blocked place'], 'save/damaged': ['one changed byte', 'all copies damaged'], 'save/older': ['version 0 is brought forward', 'unguarded'], 'save/newer': ['version 0 is brought forward', 'silent'], 'save/tabs': ['two tabs'], 'save/file': ['to a file and back'], 'save/slots': ['three kept, slots apart'], 'save/old': ["the old games' saves"], 'save/mac': ['the copy on the Mac'],
  ...Object.fromEntries(['hardcoded', 'unguarded', 'silent', 'rescue', 'waiting', 'goalless', 'sameness', 'reload', 'cdn', 'hatching', 'pushes', 'icelock'].map((k) => [`old/${k}`, [`${k}:`]])),
};
const dir = path.join(root, 'tests/sim'), files = fs.readdirSync(dir).filter((f) => f.endsWith('.test.js')).map((f) => path.join(dir, f));
const run = spawnSync('node', ['--test', '--test-reporter=tap', `--test-concurrency=${os.cpus().length}`, ...files], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }), seen = {};
for (const m of run.stdout.matchAll(/^\s*(not ok|ok) \d+ - (.*)$/gm)) { const n = m[2].replace(/\\(.)/g, '$1'); seen[n] = (seen[n] ?? true) && m[1] === 'ok'; }
const names = Object.keys(seen), failed = names.filter((n) => !seen[n]), rows = [], open = [];
const judge = (row, want, more = '') => { const got = want.map((w) => names.filter((n) => n.startsWith(w))), none = want.filter((w, i) => !got[i].length); if (none.length) { open.push(`${row}: no test "${none[0]}"`); return; } const bad = got.flat().filter((n) => !seen[n]); rows.push({ row, status: bad.length || more ? 'fail' : 'pass', by: 'unit', value: want.length, note: bad.concat(more || []).join('; ') }); };
for (const [row, want] of Object.entries(TESTS)) judge(row, want);
// where each thing is used after it has been learned: by the bots of the last run, in the steps of gates and puzzles, and where something in the chapter answers to it (ANSWERS)
const ANSWERS = { littleSun: /littleSun|\.suns\b/, icePath: /icePath|\.s\.ice\b/ };
const at = Object.fromEntries(chapters.map((c, i) => [c.id, i])), learnt = {}; for (const c of chapters) for (const l of c.learn || []) learnt[l] ??= c.id; const used = {};
for (const id of READY) { const f = path.join(root, `evidence/bots/${id}.json`); if (fs.existsSync(f)) for (const r of JSON.parse(fs.readFileSync(f, 'utf8')).runs || []) for (const k in r.uses || {}) (used[k] ??= new Set()).add(id); const { load } = await import('../src/chapters/index.js'), def = (await load(id)).make(); for (const b of def.beats) for (const k of [...(b.needs || []), ...(b.steps || []).map((s) => s.act)]) if (k) (used[k] ??= new Set()).add(id); const src = fs.readFileSync(path.join(root, `src/chapters/${id}.js`), 'utf8'); for (const k in ANSWERS) if (ANSWERS[k].test(src)) (used[k] ??= new Set()).add(id); }
for (const [k, want] of Object.entries(A)) { const from = at[learnt[k] || '0'], l = [...(used[k] || [])], early = l.filter((id) => at[id] < from && !ANSWERS[k]), later = l.filter((id) => at[id] > from); judge(`ability/${k}`, want, early.length ? `used in ${early.join(' ')}, before it is learned` : later.length < 3 ? `used in only ${later.length} later chapters: ${later.join(' ')}` : ''); }
record('tests', { passed: names.length - failed.length, failed, open, used: Object.fromEntries(Object.entries(used).map(([k, s]) => [k, [...s]])) }, rows);
console.log(`${names.length - failed.length} of ${names.length} tests passed`); for (const n of failed) console.log('NO  ' + n); for (const r of rows.filter((q) => q.status === 'fail')) console.log(`NO  ${r.row} ${r.note}`); for (const o of open) console.log('?   ' + o); console.log(`${rows.filter((r) => r.status === 'pass').length} lines of the list answered`);
process.exitCode = failed.length || rows.some((r) => r.status === 'fail') ? 1 : 0;
