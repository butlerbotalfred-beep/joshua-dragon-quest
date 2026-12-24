// A small Meshy API v2 client for this project. No dependencies. Node 22.
//
//   node meshy.mjs check                 one free read, to see whether the key works
//   node meshy.mjs plan                  every job, what it needs, what it should cost, where it stands
//   node meshy.mjs run <job|stage ...>   create, wait, download (never creates the same job twice)
//   node meshy.mjs ok <job ...>          you have LOOKED at the result and it is good: the next stage may use it
//   node meshy.mjs redo <job> ["note"]   throw a result away and allow one more try; the note is added to the prompt
//   node meshy.mjs spent                 the running tally
//
// The key lives in the cloud environment as a network secret for api.meshy.ai. It is never in this
// file, in the environment variables, in the logs or in the chat. It may only read tasks, create tasks
// and download files, on API v2. So there is no balance call here, and nothing is ever deleted: the
// tally is kept from the `consumed_credits` that Meshy returns with each task.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) // Node's fetch ignores the proxy, and the key is added by the proxy
  process.exit(spawnSync(process.execPath, process.argv.slice(1), { env: { ...process.env, NODE_USE_ENV_PROXY: '1' }, stdio: 'inherit' }).status ?? 1);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.MESHY_API || 'https://api.meshy.ai/openapi/v2';
const OUT = path.resolve(process.env.OUT || path.join(HERE, 'out'));
const BOOK = JSON.parse(fs.readFileSync(process.env.JOBS || path.join(HERE, 'cast.json'), 'utf8'));
const CAP = Number(process.env.CAP || BOOK.cap), AT_ONCE = 8, STATE = path.join(OUT, 'state.json');
fs.mkdirSync(OUT, { recursive: true });
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { jobs: {}, history: [] };
const save = () => { fs.writeFileSync(STATE + '.new', JSON.stringify(state, null, 1)); fs.renameSync(STATE + '.new', STATE); };
const wait = s => new Promise(r => setTimeout(r, s * 1000));
const jobs = new Map(BOOK.jobs.map(j => [j.name, j]));
const st = n => state.jobs[n] ||= { status: 'new' };
const spent = () => state.history.reduce((a, h) => a + (h.credits || 0), 0) + Object.values(state.jobs).reduce((a, j) => a + (j.credits || 0), 0);
const held = () => [...jobs.values()].filter(j => ['sent', 'running'].includes(st(j.name).status)).reduce((a, j) => a + cost(j), 0);
const cost = j => ({ sheet: 9, model: 35, rig: 5, clips: 3 * (j.actions?.length || 0) })[j.stage];

async function call(method, url, body) {
  for (let i = 0; ; i++) {
    let r; try { r = await fetch(API + url, { method, headers: { Authorization: 'Bearer added-by-the-environment', 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); }
    catch (e) { if (method === 'GET' && i < 5) { await wait(3 * 2 ** i); continue; } throw Object.assign(new Error('network: ' + (e.cause?.message || e.message)), { unsure: method === 'POST' }); }
    if (r.status === 429 && i < 8) { await wait(Number(r.headers.get('retry-after')) || 5 * (i + 1)); continue; }
    if (r.status >= 500 && method === 'GET' && i < 5) { await wait(3 * 2 ** i); continue; }
    const text = await r.text(); let j; try { j = JSON.parse(text); } catch { j = { text: text.slice(0, 300) }; }
    if (!r.ok) throw Object.assign(new Error(`${method} ${url} answered ${r.status}: ${JSON.stringify(j).slice(0, 400)}`), { code: r.status, unsure: method === 'POST' && r.status >= 500 });
    return { j, again: Number(r.headers.get('retry-after')) || 5, left: r.headers.get('x-ratelimit-limit') };
  }
}

const uri = f => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(f).toString('base64');
const files = n => (st(n).files || []).map(f => path.join(OUT, f));
function picture(ref) { // "michael" = front, side and back of the old model; "look:michael" = the front view of a finished sheet
  if (ref.startsWith('look:')) { const f = files('sheet-' + ref.slice(5)).filter(f => f.endsWith('.png'))[st('sheet-' + ref.slice(5)).front || 0]; if (!f) throw new Error('no finished sheet for ' + ref); return [uri(f)]; }
  return ['front', 'side', 'back'].map(v => uri(path.join(HERE, 'refs', `${ref}-${v}.jpg`)));
}
function request(j) {
  const s = st(j.name), d = BOOK.defaults;
  if (j.stage === 'sheet') {
    const refs = (j.refs || []).flatMap(picture); const own = (j.refs || []).some(r => !r.startsWith('look:')), look = (j.refs || []).some(r => r.startsWith('look:'));
    const prompt = [own && BOOK.words.keep.replace('{keep}', j.keep), look && BOOK.words.look, BOOK.words[j.rules], j.is, s.note, BOOK.words.style].filter(Boolean).join(' ');
    return refs.length ? ['/image-to-image', { ...d.sheet, prompt, reference_image_urls: refs.slice(0, 5) }] : ['/text-to-image', { ...d.sheet, prompt }];
  }
  if (j.stage === 'model') return ['/multi-image-to-3d', { ...d.model, ...(j.set || {}), ...(j.pictures ? { image_urls: j.pictures.map(f => uri(path.join(HERE, 'refs', f))) } : { input_task_id: st(j.from).task }) }];
  if (j.stage === 'rig') return ['/rigging', { ...d.rig[j.legs === 4 ? 'four' : 'two'], ...(j.height ? { height_meters: j.height } : {}), input_task_id: st(j.from).task }];
  if (j.stage === 'clips') return ['/animations', { rig_task_id: st(j.from).task, action_ids: j.actions }];
}
const links = (o, at = '') => !o ? [] : typeof o === 'string' ? (/^https?:/.test(o) ? [[at, o]] : []) : Object.entries(o).flatMap(([k, v]) => links(v, at ? at + '.' + k : k));

async function fetchFiles(j, output) {
  const s = st(j.name), dir = path.join(OUT, j.who, j.stage); fs.mkdirSync(dir, { recursive: true }); s.files = [];
  for (const [at, url] of links(output)) {
    const ext = path.extname(new URL(url).pathname) || '.bin', f = path.join(dir, `${j.name}-${at.replace(/_urls?|output\.?/g, '').replace(/\.+/g, '-').replace(/^-|-$/g, '') || 'file'}${ext}`);
    for (let i = 0; ; i++) try { const r = await fetch(url); if (!r.ok) throw new Error('download answered ' + r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); break; }
      catch (e) { if (i >= 4) throw e; await wait(2 ** i * 2); }
    s.files.push(path.relative(OUT, f));
  }
}

async function one(j) {
  const s = st(j.name);
  if (!s.task) {
    const [url, body] = request(j); const t0 = Date.now(); s.status = 'sent'; s.sent = new Date().toISOString(); save();
    try { s.task = (await call('POST', url, body)).j.id; }
    catch (e) {
      if (!e.unsure) { s.status = 'refused'; s.error = e.message; save(); return console.log('✗', j.name, e.message); }
      await wait(10); const { j: l } = await call('GET', `/tasks?type=${url.slice(1)}&page_size=20`); // the answer was lost: look before sending again
      const same = l.data.find(t => t.created_at >= t0 - 5000 && (t.input?.prompt === body.prompt) && (t.input?.input_task_id === body.input_task_id) && (t.input?.rig_task_id === body.rig_task_id));
      if (!same) { s.status = 'new'; save(); return console.log('?', j.name, 'was not created. Run it again.'); }
      s.task = same.id;
    }
    s.status = 'running'; save(); console.log('→', j.name, 'started');
  }
  for (;;) {
    const { j: t, again } = await call('GET', '/tasks/' + s.task);
    if (['SUCCEEDED', 'FAILED', 'CANCELED'].includes(t.status)) {
      s.credits = t.consumed_credits ?? cost(j); s.expires = t.expires_at && new Date(t.expires_at).toISOString();
      if (t.status !== 'SUCCEEDED') { s.status = 'failed'; s.error = t.task_error; save(); return console.log('✗', j.name, JSON.stringify(t.task_error)); }
      const o = t.output || {}; if (j.stage === 'model') delete o.texture_urls; // the maps are inside the GLB
      s.about = Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'number')); await fetchFiles(j, o); s.status = 'look'; save();
      return console.log('✓', j.name, s.credits, 'credits.', s.files.length, 'files. LOOK at them, then: node meshy.mjs ok', j.name);
    }
    s.status = 'running'; s.progress = t.progress; save(); await wait(Math.max(4, again));
  }
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'check') { const { j, left } = await call('GET', '/tasks?page_size=1'); console.log('The key works. It can read tasks.', 'Requests a second:', left, '| newest task:', j.data?.[0]?.type || 'none'); }
else if (cmd === 'plan') { let sum = 0; for (const j of BOOK.jobs) { sum += cost(j); console.log(j.name.padEnd(18), String(cost(j)).padStart(4), String(sum).padStart(6), (st(j.name).status + (st(j.name).ok ? ' ok' : '')).padEnd(10), j.from ? 'needs ' + j.from : (j.refs || []).join(' ')); } console.log('Cap', CAP, '| spent', spent()); }
else if (cmd === 'spent') console.log(spent(), 'of', CAP, 'credits.', 'Expected for what is running:', held());
else if (cmd === 'ok') { for (const n of args) { if (st(n).status !== 'look') { console.log(n, 'is', st(n).status, 'and cannot be approved'); continue; } st(n).ok = true; console.log(n, 'approved'); } save(); }
else if (cmd === 'redo') { const [n, note] = args, s = st(n); if (['sent', 'running'].includes(s.status)) { console.log(n, 'is still running'); process.exit(1); } state.history.push({ name: n, ...s, note: s.note }); state.jobs[n] = { status: 'new', note, tries: (s.tries || 0) + 1 }; save(); console.log(n, 'may run once more'); }
else if (cmd === 'run') {
  const want = BOOK.jobs.filter(j => args.some(a => a === j.name || a === j.stage || a === j.stage + '-tier' + j.tier || a === 'tier' + j.tier)); const queue = [];
  for (const j of want) { const s = st(j.name); const needs = [j.from, ...(j.refs || []).filter(r => r.startsWith('look:')).map(r => 'sheet-' + r.slice(5))].filter(Boolean);
    if (['look'].includes(s.status)) continue; if (['failed', 'refused'].includes(s.status)) { console.log('–', j.name, s.status + '. Use redo.'); continue; }
    const open = needs.filter(n => !st(n).ok); if (open.length) { console.log('–', j.name, 'waits for your ok on', open.join(', ')); continue; } queue.push(j); }
  const work = async () => { for (let j; (j = queue.shift());) { if (!st(j.name).task && spent() + held() + cost(j) > CAP) { console.log('■', j.name, 'would pass the cap of', CAP, 'credits. Not started.'); continue; } try { await one(j); } catch (e) { console.log('✗', j.name, e.message); save(); } } };
  await Promise.all(Array.from({ length: AT_ONCE }, work)); console.log('Spent so far:', spent(), 'of', CAP);
} else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(2, 9).join('\n').replace(/^\/\/ ?/gm, ''));
