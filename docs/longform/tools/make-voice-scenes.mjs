// Turns data/script.json into scenes ready for Fish Audio's Story Studio (a "voice-acting" project).
// Writes data/voice/<project>.json (scenes and cast to pass to studio_create_project, and the line ids in order)
// and data/voice/<project>.txt (the same thing as a script file, for studio_import_script).
//   node tools/make-voice-scenes.mjs
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
const script = read('script.json');
const lines = read('lines.json');
const voices = read('voices.json');
const MAX = 190;                                   // a project holds 200 lines at most
const both = { 'MICHAEL AND VANESSA': ['MICHAEL', 'VANESSA'], 'JOSHUA AND DANIEL': ['JOSHUA', 'DANIEL'], 'ALL FOUR': ['JOSHUA', 'DANIEL', 'VANESSA', 'MICHAEL'] };
const place = id => (/^0/.test(id) ? 'prologue' : /^[1-7]/.test(id) ? 'place' + id[0] : /^s\d/.test(id) ? 'side' : /^b\./.test(id) ? 'barks' : /^i\d/.test(id) ? 'letters' : 'fireside');
const direction = how => {                         // one short leading direction, performed and never spoken
  if (!how) return '';
  const t = how.replace(/[\[\]]/g, '').trim();
  return t ? `[${t}] ` : '';
};
// Stage business written inside a line, "(a long strain)", is for the actors and the camera. It must never be read aloud.
const sounds = [[/strain/, '[groan]'], [/breath/, '[breath]'], [/pause|moment|then|thinks|looks|checks|creak|thump|rings|puts|takes|steps|holds|stands|gets down/, '[pause]']];
const spoken = text => text.replace(/\(([^)]*)\)/g, (all, inside, at) => {
  if (at === 0) return '';                         // before the first word it is only something we see
  return (sounds.find(([re]) => re.test(inside)) || [0, ''])[1];
}).replace(/\s+/g, ' ').trim();
const groups = new Map();
const add = (g, scene) => { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(scene); };
for (const s of script) {
  const note = (s.notes || []).filter(n => (n.at ?? 0) <= 1).map(n => n.text).join(' ').slice(0, 480);
  const out = { title: `${s.id} ${s.title}`.slice(0, 60), scene_note: note, lines: [], ids: [] };
  for (const l of s.lines) for (const who of both[l.who] || [l.who.replace(/[^A-Z ]/g, '')]) {
    out.lines.push({ role: who, text: direction(l.how) + spoken(l.text) });
    out.ids.push(both[l.who] ? `${l.id}@${who}` : l.id);
  }
  if (out.lines.length) add(place(s.id), out);
}
for (const [id, text] of Object.entries(lines.recaps || {})) add('recaps', { title: `recap ${id}`, scene_note: 'The Keeper, close by, telling two children where the story had got to. Warm, unhurried, pleased they came back.', lines: [{ role: 'KEEPER', text }], ids: [`recap-${id}`] });
fs.rmSync(path.join(root, 'data/voice'), { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'data/voice'), { recursive: true });
let total = 0, bytes = 0; const report = [];
for (const [g, scenes] of groups) {
  const parts = [[]]; let n = 0;
  for (const s of scenes) { if (n + s.lines.length > MAX) { parts.push([]); n = 0; } parts.at(-1).push(s); n += s.lines.length; }
  parts.forEach((p, i) => {
    const name = `rdr ${g}${parts.length > 1 ? ' ' + 'abcdef'[i] : ''}`;
    const roles = [...new Set(p.flatMap(s => s.lines.map(l => l.role)))];
    const cast = roles.map(role => ({ role, voice_id: voices.cast[role]?.voice || null }));
    const file = name.replace(/ /g, '-');
    fs.writeFileSync(path.join(root, 'data/voice', file + '.json'), JSON.stringify({ name, cast, scenes: p.map(s => ({ title: s.title, scene_note: s.scene_note, roles: [...new Set(s.lines.map(l => l.role))], lines: s.lines, ids: s.ids })) }, null, 1));
    fs.writeFileSync(path.join(root, 'data/voice', file + '.txt'), p.map(s => `SCENE: ${s.title}\n(${s.scene_note})\n\n${s.lines.map(l => `${l.role}: ${l.text}`).join('\n')}\n`).join('\n\n'));
    const count = p.reduce((a, s) => a + s.lines.length, 0);
    const b = p.reduce((a, s) => a + s.lines.reduce((c, l) => c + Buffer.byteLength(l.text.replace(/\[[^\]]*\]\s*/g, '')), 0), 0);
    total += count; bytes += b; report.push([name, p.length, count, b, cast.filter(c => !c.voice_id).map(c => c.role).join(', ')]);
  });
}
for (const r of report) console.log(r[0].padEnd(16), String(r[1]).padStart(4), 'scenes', String(r[2]).padStart(5), 'lines', String(r[3]).padStart(7), 'credits', r[4] ? 'voice to choose: ' + r[4] : '');
console.log('total', total, 'lines', bytes, 'credits for one take each');
const left = [...groups.values()].flat().flatMap(s => s.lines).filter(l => /[()]/.test(l.text));
if (left.length) { console.log('stage business still in a spoken line:', left.map(l => l.text)); process.exitCode = 1; }
const long = script.flatMap(s => s.lines).filter(l => Buffer.byteLength(l.text) > 480);
if (long.length) { console.log('too long for one line:', long.map(l => l.id).join(' ')); process.exitCode = 1; }
