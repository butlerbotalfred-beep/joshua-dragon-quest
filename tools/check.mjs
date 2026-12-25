// The quick check: rules about the code and the data that no picture is needed for. Exits 1 if anything is wrong.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { READY, load } from '../src/chapters/index.js'; import { chapters, script, tuning as T, lines as LINES, foes as FOES } from '../data/all.js'; import { learnedBefore } from '../src/sim/sim.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), bad = [], say = (x) => bad.push(x), results = [];
const walk = (d, f = []) => { if (!fs.existsSync(path.join(root, d))) return f; for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const p = path.posix.join(d, e.name); e.isDirectory() ? walk(p, f) : f.push(p); } return f; };
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
// 1. the game without pictures knows nothing about pictures, sound or the page
for (const f of [...walk('src/sim'), ...walk('src/core'), ...walk('src/chapters')]) { const t = read(f); for (const m of t.matchAll(/(?:from|import\()\s*['"`]([^'"`]+)/g)) { if (/view|audio|kits|three|vendor/.test(m[1])) say(`${f} imports ${m[1]}`); if (!m[1].startsWith('.')) say(`${f} imports ${m[1]}, which is not part of the game`); } if (/src\/sim|src\/chapters/.test(f) && /\b(document|window|localStorage|Math\.random|Date\.now|performance)\b/.test(t.replace(/\/\/.*$/gm, ''))) say(`${f} reaches outside the game or uses chance that is not seeded`); }
// 2. nothing is fetched from anywhere else, and the old saves are only read
for (const f of [...walk('src'), 'index.html', 'bench.html'].filter((f) => fs.existsSync(path.join(root, f)))) { const t = read(f); for (const m of t.matchAll(/https?:\/\/[^\s'"`)]+/g)) if (!/w3\.org|localhost|127\.0\.0\.1/.test(m[0])) say(`${f} names ${m[0]}`); if (/royal_dragon_rescue_save_v1|joshua_dragon_quest_save_v1/.test(t) && f !== 'src/core/save.js') say(`${f} names an old save`); }
// 3. data copied from the plan is up to date
try { execFileSync('node', ['tools/data.mjs', '--check'], { cwd: root, stdio: 'pipe' }); } catch (e) { say('data/all.js: ' + String(e.stdout || e.message).trim().slice(0, 200)); }
// 4. words that are not ours
const words = /\b(curse[sd]?|demons?|devils?|imps?|witch(es)?|ghosts?|spirits?|gods?|goddess|pray(s|ed|er|ers)?|damn|hell|kill(s|ed|ing)?|dies?|died|dead|death|blood|murder)\b/i;
for (const s of script) for (const l of s.lines) if (l.text && words.test(l.text)) say(`line ${l.id}: "${l.text.match(words)[0]}"`);
for (const f of [...walk('src/view'), ...walk('src/ui'), ...walk('src/sim')].filter((q) => q.endsWith('.js'))) for (const m of read(f).matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.){12,}?)\1/g)) if (/ /.test(m[2]) && !/[{};=]|px|var\(/.test(m[2]) && words.test(m[2])) say(`${f}: "${m[2].match(words)[0]}"`);
// 5. every chapter that exists: gates can be opened by somebody, with something learned before; checkpoints near enough
const HERO = { dash: 'joshua', windRun: 'joshua', gale: 'joshua', spark: 'daniel', littleSun: 'daniel', greatFlame: 'daniel', crawl: 'daniel', frost: 'vanessa', icePath: 'vanessa', greatFreeze: 'vanessa', slam: 'michael', lift: 'michael', mightyPush: 'michael' };
for (const id of READY) { const w0 = bad.length, ch = (await load(id)).make(), plan = chapters.find((c) => c.id === id), known = new Set([...learnedBefore(id), ...(plan.knownAtStart || []), ...(plan.learn || [])]);
  if (ch.beats.length !== plan.beats.length) say(`${id}: ${ch.beats.length} beats, the plan has ${plan.beats.length}`);
  for (const b of ch.beats) { for (const n of b.needs || []) if ((T.gifts[n] || T.together[n] || T.dragons[n]) && !known.has(n)) say(`${id} beat ${b.i} needs ${n}, not learned yet`); if (b.k === 'gate' && !b.done && !ch.parts[b.part]) say(`${id} beat ${b.i}: no part for the gate`); for (const s of b.steps || []) if (HERO[s.act] && HERO[s.act] !== s.who && !s.bot) say(`${id} beat ${b.i}: ${s.who} can't do ${s.act}`); if (b.k === 'fight' && (!b.foes || !Object.keys(b.foes).length)) say(`${id} beat ${b.i}: a fight with nobody`); }
  for (const n of ['wide', 'play']) if (!ch.views[n]) say(`${id}: no ${n} view`); if (!ch.lookId) say(`${id}: no light`); if (bad.length === w0) results.push({ row: `gates/${id}`, status: 'pass', by: 'unit' }); }
// two kits that give two things the same name: the browser refuses to start, and nothing here would notice
{ const seen = {}; for (const f of walk('src/view')) { const text = read(f); for (const m of [...text.matchAll(/(?<![\w.])(SEE|PART|PROP|DRESS|THING|CRAFT|SHAPE|GROUND)(?:\.(\w+)|\['([^']+)'\]) = /g), ...text.matchAll(/add(Material)\('(\w+)'/g)]) { const n = m[1] + '.' + (m[2] || m[3]); if (seen[n]) say(`${n} is made in ${seen[n]} and again in ${f}`); seen[n] = f; } } }
// 6. licenses beside what is not ours; files that are too large to read
for (const d of fs.readdirSync(path.join(root, 'vendor'))) if (!walk('vendor/' + d).some((f) => /licen[cs]e|OFL|NOTICE/i.test(f))) say(`vendor/${d} has no license beside it`);
for (const f of walk('src')) { const n = read(f).split('\n').length; if (n > 500) say(`${f} has ${n} lines`); }
{ const { secrets, file } = await import('./secrets.mjs'); if (fs.readFileSync(file, 'utf8') !== await secrets()) say('data/secrets.js is out of date: npm run secrets'); }
// 7. the story: secrets in their order, no animal among the foes, nothing that bleeds, names that everybody uses alike, and a source for every file
const story = (row, fail) => { for (const f of fail) say(`${row}: ${f}`); results.push({ row: `story/${row}`, status: fail.length ? 'fail' : 'pass', by: 'unit' }); };
{ const order = Object.fromEntries(chapters.map((c, i) => [c.id, i])), where = (id) => chapters.map((c) => c.id).filter((c) => id === c || id.startsWith(c) && !/[\d.]/.test(id[c.length] || '')).sort((a, b) => b.length - a.length)[0], told = [];
  for (const s of script) for (const l of s.lines) told.push([l.id, where(s.id), l.text || '']);
  for (const [k, group] of Object.entries(LINES)) if (group && typeof group === 'object') for (const [id, v] of Object.entries(group)) told.push([`${k} ${id}`, where(id), JSON.stringify(v)]);
  for (const c of chapters) told.push([`name of ${c.id}`, c.id, c.name]);
  const SECRET = [[/five eggs|too late/i, '4.7'], [/fifth egg|your brothers and (your )?sisters|she (is|was) the fifth/i, '6.4'], [/\b(Stormheart|Vesper|Marigold)\b/, '7.1']];
  story('order', told.flatMap(([id, c, t]) => SECRET.filter(([re, from]) => c && re.test(t) && order[c] < order[from]).map(([re]) => `${id} tells "${t.match(re)[0]}" too early`)));
  story('words', [...bad.filter((b) => /^line |^src\/(view|ui|sim)/.test(b)), ...told.filter(([, , t]) => words.test(t)).map(([id, , t]) => `${id}: ${t.match(words)[0]}`)]);
  story('hurt', told.filter(([, , t]) => /\b(bleed(s|ing)?|bled|wound(s|ed)?|corpse|bones|gore|stab(s|bed)?|slain|slay)\b/i.test(t)).map(([id, , t]) => `${id}: ${t.slice(0, 60)}`));
  const GENTLE = /\b(owls?|deer|rabbits?|hares?|horses?|dogs?|hounds?)\b/i; story('animals', Object.entries(FOES).filter(([k, f]) => GENTLE.test([k, f.name, f.body].join(' '))).map(([k]) => `foe ${k}`));
  const spell = /\b(Joshu(?!a\b)\w*|Vanesa|Micheal|Danial|Renée|Rene\b|Samsun|Speedie|Frostie)\b/; story('names', told.filter(([, , t]) => spell.test(t)).map(([id, , t]) => `${id}: ${t.match(spell)[0]}`));
  const rules = [...read('assets/SOURCES.md').matchAll(/^\| `([^`]+)` \|/gm)].map((m) => new RegExp('^' + m[1].replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*') + '$')); story('licenses', walk('assets').filter((f) => !rules.some((r) => r.test(f)))); }
// 8. the limits: the other branches stand where they stood, nothing went out, no key lies about (only when asked: it needs the network)
if (process.argv.includes('limits') || process.argv.includes('--record')) {
  const git = (...a) => execFileSync('git', a, { cwd: root }).toString(), STOOD = { main: '780bb1f', 'build/claude': '9cb4ea8', 'build/gemini': '22719fe' }, now = Object.fromEntries(git('ls-remote', 'origin', ...Object.keys(STOOD)).trim().split('\n').map((l) => l.split('\t')).map(([h, r]) => [r.replace('refs/heads/', ''), h.slice(0, 7)]));
  const moved = Object.keys(STOOD).filter((b) => now[b] !== STOOD[b]), limit = (row, fail) => { for (const f of fail) say(`${row}: ${f}`); results.push({ row: `limits/${row}`, status: fail.length ? 'fail' : 'pass', by: 'unit' }); };
  limit('branches', moved.map((b) => `${b} is at ${now[b]}, it was at ${STOOD[b]}`));
  let pr = {}; try { pr = JSON.parse(execFileSync('gh', ['api', 'repos/butlerbotalfred-beep/joshua-dragon-quest/pulls/5'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); } catch { pr = { none: true }; }
  const needs = JSON.parse(read('package.json')); limit('published', [...moved.map((b) => `${b} has moved`), pr.none ? 'the pull request could not be read' : '', pr.merged ? 'the pull request is merged' : '', !pr.none && !pr.draft ? 'the pull request is no draft any more' : '', needs.dependencies || needs.devDependencies ? 'something has to be installed' : ''].filter(Boolean));
  const KEY = /\b(msy_[A-Za-z0-9]{12,}|sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|Bearer (?!added-by)[A-Za-z0-9._-]{24,})\b/; limit('key', git('ls-files').trim().split('\n').filter((f) => /\.(m?js|json|md|html|css|py|command|txt|webmanifest)$/.test(f) && fs.existsSync(path.join(root, f)) && KEY.test(read(f))));
}
if (process.argv.includes('--record')) { const { record } = await import('./record.mjs'); record('check', { bad }, results); }
if (process.argv.includes('--json')) console.log(JSON.stringify({ bad, results }));
else console.log(bad.length ? bad.map((b) => '  x ' + b).join('\n') + `\n${bad.length} to put right` : `check passed: ${READY.length} chapters, ${script.length} scenes, nothing to put right`);
process.exitCode = bad.length ? 1 : 0;
