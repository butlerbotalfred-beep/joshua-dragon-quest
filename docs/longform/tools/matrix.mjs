#!/usr/bin/env node
// The test and evidence matrix.
//   node tools/matrix.mjs make            builds every row from the plan's data -> evidence/matrix.json (keeps results already recorded)
//   node tools/matrix.mjs merge <folder>  reads result files and fills in status
//   node tools/matrix.mjs report          writes evidence/matrix.md, the page to read, and exits 1 if anything that should pass does not
// A result file holds one result or a list of them:
//   { "row": "finish/1.4/easy", "status": "pass|fail|blocked", "by": "unit|bot|browser|measure|agent|device|person",
//     "value": 9.8, "evidence": "evidence/bots/1.4.json", "commit": "abc1234", "at": "2027-01-03T10:00:00Z", "note": "" }
// Rules this tool enforces, so that nobody has to remember them:
//   * a row that needs a person can only be passed by a person, and one that needs a device only by that device;
//   * a pass without a commit and an evidence file that exists is refused;
//   * a pass goes stale when a file it depends on has changed since that commit;
//   * every row that is not passed is listed. "Not tested" is a result too.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const plan = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const root = process.env.GAME_ROOT || plan;                         // the build runs it with the game's own folder
const file = path.join(root, 'evidence/matrix.json');
const read = f => JSON.parse(fs.readFileSync(path.join(plan, 'data', f), 'utf8'));
const DIFF = ['easy', 'medium', 'hard'];

function make() {
  const all = read('chapters.json'), chapters = all.chapters || all, script = read('script.json'), lines = read('lines.json');
  const keep = read('keepsakes.json'), foes = read('foes.json');
  const rows = []; const seen = new Set();
  const add = (id, area, what, how, pass, needs = 'cloud', paths = ['src/sim', 'src/core']) => { if (seen.has(id)) throw Error('twice: ' + id); seen.add(id); rows.push({ id, area, what, how, pass, needs, paths, status: 'open' }); };
  for (const c of chapters) {
    const p = [`src/chapters/${c.id}.js`, 'src/sim', 'src/core', 'data'];
    const v = [`src/chapters/${c.id}.js`, 'src/view', 'src/kits', 'assets'];
    for (const d of DIFF) {
      add(`finish/${c.id}/${d}`, 'Chapters', `${c.id} ${c.name} can be finished on ${d}`, `npm run bots -- ${c.id}`, 'child, family and teen bots all finish', 'cloud', p);
      add(`lanterns/${c.id}/${d}`, 'Checkpoints', `every checkpoint of ${c.id} (${c.checkpoints.length}) saves, closes, loads and goes on, ${d}`, `npm run bots -- ${c.id} --reload`, 'same state after loading, then finishes', 'cloud', p);
    }
    add(`beats/${c.id}`, 'Chapters', `all ${c.beats.length} beats of ${c.id} happen, and nothing that is not in the plan`, `npm run bots -- ${c.id}`, 'both lists equal', 'cloud', p);
    add(`time/${c.id}`, 'Playing time', `${c.id} takes as long as planned`, `npm run bots -- ${c.id}`, 'within 25% of tools/plan-report.md, and at most 180 s between checkpoints', 'cloud', p);
    add(`nuisance/${c.id}`, 'Bugs', `ten minutes of nonsense in ${c.id}`, `npm run bots -- ${c.id} --nuisance`, 'never stuck, no error, can still be finished', 'cloud', p);
    add(`gates/${c.id}`, 'Progression', `no gate in ${c.id} can lock anybody out`, 'npm run check', 'what each gate needs is learned before, and somebody who can do it is there', 'cloud', p);
    add(`two/${c.id}`, 'Players', `${c.id} with two players, one joining and leaving`, `npm run bots -- ${c.id} --players 2`, 'finishes, nobody is left behind', 'cloud', p);
    add(`browser/${c.id}`, 'Bugs', `${c.id} loads, plays, saves and loads again in a browser`, `npm run browser -- ${c.id}`, 'no error in the console, no missing file', 'cloud', [...p, ...v]);
    for (const w of ['wide', 'play']) add(`view/${c.id}/${w}`, 'Pictures', `${c.id}, ${w} view`, `npm run frames -- ${c.id}`, 'the ten questions in 07-art.md, answered by somebody who did not make it', 'cloud', v);
    add(`weight/${c.id}`, 'Speed', `${c.id} stays inside its limits on High and Medium`, `npm run browser -- ${c.id} --measure`, 'draw calls, triangles, textures, download and thinking time as in 09-tech.md', 'cloud', [...p, ...v]);
    add(`sound/${c.id}`, 'Sound', `${c.id}: every line, effect and silence as planned`, `npm run audio:check -- ${c.id}`, 'nothing missing, no two story lines at once, quiet where it should be', 'cloud', [`src/chapters/${c.id}.js`, 'src/audio', 'assets/audio']);
    c.beats.forEach((b, i) => {
      if (b.k === 'fight') for (const d of DIFF) add(`fight/${b.id || c.id + '#' + i}/${d}`, 'Fights', `${b.id || c.id}: ${b.twist || 'fight'}, ${d}`, `npm run balance -- ${c.id}`, 'inside the table in 05-difficulty.md', 'cloud', p);
      if (b.k === 'boss') for (const d of DIFF) add(`guardian/${c.id}#${i}/${d}`, 'Guardians', `${c.id}: ${(b.note || b.id || 'act').slice(0, 70)}, ${d}`, `npm run balance -- ${c.id}`, 'inside the table, every warning long enough, ends in kindness', 'cloud', p);
      if (b.k === 'puzzle') add(`puzzle/${c.id}#${i}`, 'Puzzles', `${c.id}: ${(b.note || b.kind).slice(0, 80)}`, `npm test -- puzzles`, 'solved from every state it can be left in, at all three lengths, four hints work, sight alone and sound alone are enough', 'cloud', p);
      if (b.k === 'ride') add(`ride/${c.id}#${i}`, 'Rides', `${c.id}: ${(b.note || b.kind || 'ride').slice(0, 70)}`, `npm run bots -- ${c.id}`, 'finished on all settings, and by a player who does nothing on Easy', 'cloud', p);
    });
  }
  for (const s of script.filter(s => s.kind === 'scene')) add(`scene/${s.id}`, 'Scenes', `${s.id} ${s.title}`, 'npm run scenes', 'watched and skipped end the same, every line heard and captioned, camera never inside anything', 'cloud', ['src/view/scenes', 'src/chapters', 'data']);
  for (const s of script.filter(s => ['talk', 'tale', 'rest', 'bark'].includes(s.kind))) add(`${s.kind}/${s.id}`, 'Scenes', `${s.id} ${s.title}`, 'npm run scenes', s.kind === 'bark' ? 'said at the right moment, never twice in six minutes, never over the story' : 'starts, can be walked away from, comes back or lets go, captioned', 'cloud', ['src/view/scenes', 'src/audio', 'src/chapters', 'data']);
  for (const g of ['Bear', 'Vine', 'Golem', 'Yeti', 'Gargoyle']) for (const n of [1, 2, 3]) add(`trial/${g.toLowerCase()}-${n}`, 'Fights', `Guardian Trial: ${g} ${n}`, 'npm run balance -- trials', 'opens after the guardian is free, all three goals reached by the teen bot, first goal by the family bot');
  for (const g of new Set(script.map(s => s.id.split(/[.a-z]/)[0] || s.id[0]))) add(`lines/${g || 'anywhere'}`, 'Sound', `recorded lines of group ${g || 'anywhere'} say what is written`, 'npm run audio:check', '98% of words, no stage direction spoken', 'cloud', ['assets/audio', 'data']);
  const ability = { crawl: 'Daniel crawls', dash: 'Lightning Dash', spark: 'Spark', frost: 'Frost', slam: 'Slam', lift: 'Lift', icePath: 'Ice Path', iceBlock: 'Ice Block', littleSun: 'Little Sun', windRun: 'Wind Run', upYouGo: 'Up You Go', stay: 'Stay', comet: 'Comet', gale: 'Gale and glide', cloud: 'Cloud', forge: 'Forge', holdHands: 'Holding hands', greatFlame: 'Great Flame', skate: 'Skate', greatFreeze: 'Great Freeze', mightyPush: 'Mighty Push', allTogether: 'All Together' };
  for (const [k, n] of Object.entries(ability)) add(`ability/${k}`, 'Progression', `${n}: learned once, needed later, used at least three more times`, 'npm test -- abilities && npm run bots -- all', 'works on every surface, with every hero who has it, and never before it is learned');
  for (const r of ['Shatter', 'Comet tail', 'Launch', 'Steam', 'Soften', 'Slide']) add(`reaction/${r.toLowerCase().replace(' ', '-')}`, 'Fights', `${r}, by a player and set up by the family`, 'npm test -- reactions', 'right result, right sound, counted for Royal Magic only when a player did part of it');
  for (const f of Object.keys(foes)) add(`foe/${f}`, 'Fights', `${f}: warning, strike, crack, shatter`, 'npm test -- foes', 'warning as long as tuning.json says on each setting, cannot be beaten by pressing one button on Hard');
  for (const g of ['Bear', 'Old Vine', 'Golem', 'Yeti', 'Gargoyle']) add(`lesson/${g.toLowerCase().replace(' ', '-')}`, 'Progression', `lessons after ${g}: both choices for each hero, and changing them at a camp`, 'npm test -- lessons', 'each does what the table says');
  for (const [a, n] of [['berries', 100], ['stones', 18], ['friends', 9]]) add(`secrets/${a}`, 'Secrets', `all ${n} ${a} can be reached, are saved, and are counted once`, 'npm run bots -- all --seeker', `${n} of ${n}`);
  const list = Array.isArray(keep) ? keep : (keep.keepsakes || Object.entries(keep).filter(([k]) => k !== 'about').map(([id, v]) => ({ id, ...v })));
  for (const k of list) add(`keepsake/${k.id || k.name}`, 'Secrets', `${k.name || k.id}: found, worn, does what it says`, 'npm test -- keepsakes', 'effect as in keepsakes.json');
  for (const [i, n] of [['main', 'nothing found but the way'], ['lanterns', 'all berries'], ['tale', 'all stones'], ['home', 'all friends'], ['all', 'everything'], ['none-but-friends', 'friends without berries'], ['after', 'going back after the end to find the rest']]) add(`ending/${i}`, 'Endings', `the ending with ${n}`, 'npm run scenes -- endings', 'right scenes in the right order, saved, can be seen again');
  for (const n of ['Stormheart', 'Candle', 'Vesper', 'Marigold']) add(`name/${n}`, 'Endings', `she is called ${n}`, 'npm run scenes -- endings', 'every later line, page and sound uses it');
  for (const d of DIFF) add(`whole/${d}`, 'Chapters', `the whole story in one go on ${d}, saves carried from chapter to chapter`, `npm run bots -- story --diff ${d}`, 'title to credits', 'cloud', ['src', 'data']);
  add('whole/switching', 'Difficulty', 'the setting and all five sliders changed in the middle of fights, puzzles and scenes', 'npm run bots -- story --switching', 'takes effect at once, nothing lost');
  add('whole/hours', 'Playing time', 'main story, family bot, Medium', 'npm run bots -- story', '6.0 hours or more by the rules in 10-content-budget.md', 'cloud', ['src', 'data']);
  for (const [i, w] of Object.entries({ closings: '1,000 random closings', full: 'storage full', blocked: 'storage blocked or private', damaged: 'one copy damaged, then both', older: 'a save from every older version', newer: 'a save from the future', tabs: 'two tabs', file: 'out to a file and in again on another device', slots: 'three slots, no way to overwrite by accident', old: "the old games' saves are read and never written", mac: 'the copy on the Mac' })) add(`save/${i}`, 'Saves', w, 'npm test -- saves', 'nothing lost beyond the last checkpoint, and the player is told the truth', 'cloud', ['src/core/save.js']);
  for (const dev of ['controller', 'keyboard', 'touch']) for (const a of ['every action in play', 'every menu', 'changed buttons', 'simple controls', 'unplugged and back in the middle of a fight']) if (!(dev === 'touch' && /unplugged/.test(a))) add(`controls/${dev}/${a.split(' ').slice(0, 2).join('-')}`, 'Controls', `${dev}: ${a}`, 'npm run browser -- controls', 'all work, nothing needs a second device', 'cloud', ['src/core/input.js', 'src/view/menus']);
  for (const [i, w] of Object.entries({ join: 'join and leave at any moment, in fights and scenes too', same: 'both want the same hero', apart: 'walk apart as far as they can', helper: 'Little Helper through a whole place', three: 'three players, first chapter of each place', four: 'four players, first chapter of each place', pass: '"Pass it over" and back' })) add(`players/${i}`, 'Players', w, 'npm run bots -- players', 'nobody stuck, camera shows everybody or brings them back');
  for (const [i, w] of Object.entries({ silent: 'whole story with sound off', captions: 'captions at three sizes, longest line', contrast: 'high contrast, in the darkest and brightest chapter', colorless: 'whole story without color', text: 'interface at 150%', slow: '70% speed', flashes: 'nothing flashes more than three times a second', shake: 'shake, blur, grain and lean off', gentle: 'Gentler shadows in 3.7 and 4.35', spiders: 'Round spiders', pass: 'any fight, ride or puzzle passed after trying', onehand: 'controller with one hand', spoken: 'menus and goals spoken' })) add(`access/${i}`, 'Accessibility', w, 'npm run browser -- access', 'as described in 06-ux.md', 'cloud', ['src/view', 'src/core/settings.js']);
  for (const [i, w, p] of [['leaks', 'all 53 chapters in a row, twice', 'memory back within 5%, nothing left of a chapter two later'], ['soak', 'two hours in one sitting', 'no error, no growth, sound still in time'], ['first', 'first load', '30 MB or less, no more than 40 requests'], ['stalls', 'longest pause in play, by what caused it', 'none from loading or shaders after the first second of a chapter'], ['offline', 'the network pulled out after loading', 'plays on, says so when the next chapter is not there']]) add(`speed/${i}`, 'Speed', w, 'npm run soak', p, 'cloud', ['src', 'assets']);
  for (const [dev, name] of [['studio', 'Mac Studio, Safari and Chrome'], ['mini', 'Mac mini, the family\'s'], ['ipad', 'iPad, the family\'s']]) {
    add(`device/${dev}/speed`, 'Speed', `${name}: four heaviest views`, 'bench.html', dev === 'ipad' ? '60 a second, never under 30 in scenes' : '95 of 100 frames under 16.7 ms at 1080p', dev, ['src/view', 'assets']);
    add(`device/${dev}/play`, 'Controls', `${name}: controller, sound, full screen, saving, coming back after sleep`, 'ten minutes by hand', 'all work', dev, ['src']);
  }
  add('device/ipad/home', 'Saves', 'iPad: added to the home screen, saves still there after eight days', 'by hand', 'still there', 'ipad', ['src/core/save.js']);
  for (const w of ['six people and their old models', 'six dragons and their old models', 'guardians', 'faces of all who speak, talking', 'capes, hair and wings in wind', 'every movement of every hero', 'hands that meet, all pairs']) add(`art/${w.split(' ').slice(0, 3).join('-').replace(/,/g, '')}`, 'Pictures', w, 'npm run frames -- people', 'looked at by somebody who did not make them, next to the target frames', 'cloud', ['src/view', 'assets/models']);
  for (const [i, w] of Object.entries({ words: 'no word from the "never" list anywhere, seen or heard', order: 'no secret is told before its chapter, in lines, pages, names or captions', names: 'names, sayings and the count of eggs are the same everywhere', hurt: 'nobody is hurt for good, no animal is harmed, nothing bleeds', animals: 'owls, deer, rabbits, horses and dogs are never foes or frightening, not even as Hollows', licenses: 'every file has a source and a right to be used' })) add(`story/${i}`, 'Story', w, 'npm run check', 'none found', 'cloud', ['data', 'src', 'assets']);
  for (const [i, w] of Object.entries({ hardcoded: 'chapters named in code instead of data', unguarded: 'missing fields in a save crash a menu', silent: 'a save of another version is thrown away without a word', rescue: 'the family skips rescues while following', waiting: 'foes wait to be walked up to', goalless: 'the player does not know what to do next', sameness: 'two places can be mistaken for each other', reload: 'finished is never read back', cdn: 'the game needs the internet to start', hatching: 'skipping the hatching scene loses the dragon', select: 'choosing a chapter overwrites dragons already won', pushes: 'the family solves a puzzle by itself, or pushes blocks about', dispose: 'nothing is thrown away between chapters', icelock: 'a guardian can be kept frozen for ever', openpath: 'a gate can be walked around or jumped' })) add(`old/${i}`, 'Old faults', `from the old builds: ${w}`, 'npm test -- old-faults', 'cannot happen here');
  for (const [i, w, p] of [['branches', "main, build/claude and build/gemini have not moved", 'same commits as in 01-baseline.md, or moved by somebody else'], ['published', 'nothing was published, merged, bought or installed', 'nothing'], ['key', 'no key in any file, log or picture', 'none']]) add(`limits/${i}`, 'Limits', w, 'npm run check -- limits', p, 'cloud', ['.']);
  for (const [i, w, p] of [['look', 'Michael on the look, after Milestone 1', 'his words'], ['adult', 'Michael or Vanessa play a whole place on Medium', 'time, what was dull, what was unfair'], ['joshua', 'Joshua plays a whole place on Easy without help', 'time, where he stopped, whether he wants to go on'], ['daniel', 'Daniel as Little Helper', 'ten minutes'], ['hard', 'an experienced player on Hard', 'time, tries'], ['whole', 'somebody plays the whole story', 'hours'], ['listen', 'Michael on the voices and the music', 'his words'], ['voices', "the family's own voices", 'recorded, with their yes'], ['fear', 'a grown-up watches 3.7 and 4.35 first', 'all right for bedtime, or not']]) add(`people/${i}`, 'People', w, 'evidence/people.md', p, 'person', ['src', 'assets']);
  let old = {}; if (fs.existsSync(file)) old = Object.fromEntries(JSON.parse(fs.readFileSync(file, 'utf8')).rows.map(r => [r.id, r]));
  for (const r of rows) { const o = old[r.id]; if (o && o.status !== 'open') for (const k of ['status', 'by', 'value', 'evidence', 'commit', 'at', 'note']) if (o[k] !== undefined) r[k] = o[k]; }
  const gone = Object.keys(old).filter(id => !seen.has(id)); if (gone.length) console.log('rows that no longer exist (say why in the log):', gone.join(', '));
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify({ about: 'Made by tools/matrix.mjs. Never edit by hand.', rows }, null, 0).replace(/\},\{/g, '},\n{'));
  return rows;
}
const load = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const may = { cloud: ['unit', 'bot', 'browser', 'measure', 'agent', 'device', 'person'], studio: ['device', 'person'], mini: ['device', 'person'], ipad: ['device', 'person'], person: ['person'] };
function merge(folder) {
  const m = load(), by = Object.fromEntries(m.rows.map(r => [r.id, r])); let ok = 0; const refused = [];
  for (const f of fs.readdirSync(folder).filter(f => f.endsWith('.json'))) for (const x of [].concat(JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8')))) {
    const r = by[x.row]; let why = '';
    if (!r) why = 'no such row'; else if (!['pass', 'fail', 'blocked'].includes(x.status)) why = 'status must be pass, fail or blocked';
    else if (r.at && x.at && x.at < r.at) continue;
    else if (x.status === 'pass') { if (!may[r.needs].includes(x.by)) why = `needs ${r.needs}, was ${x.by}`; else if (!x.commit) why = 'no commit'; else if (!x.evidence || !fs.existsSync(path.join(root, x.evidence))) why = 'no evidence file'; }
    if (why) { refused.push(`${x.row}: ${why}`); continue; }
    Object.assign(r, { status: x.status, by: x.by, value: x.value, evidence: x.evidence, commit: x.commit, at: x.at, note: x.note }); ok++;
  }
  // a check that names only what is wrong and no longer names a row, in a later whole run, takes its complaint back; that is not yet a pass
  for (const r of m.rows) if (r.status === 'fail' && /^evidence\/(?!results).*\.json$/.test(r.evidence || '') && fs.existsSync(path.join(root, r.evidence))) { const e = JSON.parse(fs.readFileSync(path.join(root, r.evidence), 'utf8')); if (e.at > r.at) { console.log(`${r.id}: no longer named in the run of ${e.commit}`); Object.assign(r, { status: 'open', note: `failed on ${r.commit}; no longer named in the run of ${e.commit}`, commit: undefined, at: undefined, evidence: undefined, by: undefined, value: undefined }); } }
  fs.writeFileSync(file, JSON.stringify(m, null, 0).replace(/\},\{/g, '},\n{')); console.log(ok, 'results recorded'); if (refused.length) { console.log('refused:\n ' + refused.join('\n ')); process.exitCode = 1; }
}
function stale(r) { if (r.status !== 'pass' || !r.commit) return false; try { execFileSync('git', ['diff', '--quiet', r.commit, '--', ...r.paths], { cwd: root, stdio: 'ignore' }); return false; } catch (e) { return true; } }
function report() {
  const { rows } = load(); for (const r of rows) if (stale(r)) r.status = 'stale';
  const S = ['pass', 'fail', 'stale', 'blocked', 'open'], areas = [...new Set(rows.map(r => r.area))]; const n = (a, s) => rows.filter(r => (!a || r.area === a) && r.status === s).length;
  const out = ['# Test and evidence matrix', '', 'Made by `tools/matrix.mjs report`. "Open" means not tested. "Stale" means it passed, and something it depends on has changed since.', '', '| Area | ' + S.join(' | ') + ' | all |', '| --- |' + ' ---: |'.repeat(S.length + 1), ...areas.map(a => `| ${a} | ${S.map(s => n(a, s)).join(' | ')} | ${rows.filter(r => r.area === a).length} |`), `| **All** | ${S.map(s => n(null, s)).join(' | ')} | ${rows.length} |`, '', '## Waiting for a person or a device', '', '| What | Needs | Status |', '| --- | --- | --- |', ...rows.filter(r => r.needs !== 'cloud').map(r => `| ${r.what} | ${r.needs} | ${r.status}${r.value ? ': ' + r.value : ''} |`), ''];
  const bad = rows.filter(r => ['fail', 'blocked', 'stale'].includes(r.status)); out.push('## Failing, blocked or stale', '', ...(bad.length ? bad.map(r => `- \`${r.id}\` ${r.what}: ${r.status}${r.note ? ', ' + r.note : ''}`) : ['Nothing.']), '');
  fs.writeFileSync(path.join(path.dirname(file), 'matrix.md'), out.join('\n')); console.log(S.map(s => `${s} ${n(null, s)}`).join(', '), 'of', rows.length); if (n(null, 'fail') + n(null, 'stale')) process.exitCode = 1;
}
const [cmd, arg] = process.argv.slice(2);
if (cmd === 'make') console.log(make().length, 'rows'); else if (cmd === 'merge') merge(arg); else if (cmd === 'report') report(); else console.log('make | merge <folder> | report');
