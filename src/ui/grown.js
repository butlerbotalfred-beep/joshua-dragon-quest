// One page for grown-ups: how long, how hard, how dark, who plays, and where the adventure is kept.
import { licenses } from './credits.js';
export const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const time = (s = 0) => (s < 60 ? 'less than a minute' : s < 3600 ? Math.round(s / 60) + ' minutes' : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`);
const LEVELS = ['easy', 'medium', 'hard'], SAY = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }, PART = { fights: 'Fights', puzzles: 'Puzzles', jumping: 'Jumping', clocks: 'Clocks', family: 'Family help' };
const KEEP = 21; // days that are remembered
export function clock(m, dt) { const k = day(), d = m.days || (m.days = {}); m.played += dt; if (d[k] === undefined) { d[k] = 0; for (const old of Object.keys(d).sort().slice(0, -KEEP)) delete d[old]; } d[k] += dt; }
export async function grown(app) {
  const S = app.set, L = await app.saves.latest(), m = L && L.data, mac = await app.copy.here(), plain = (t, head) => ({ t, head: head && `<b>${head}</b>`, cls: 'plain', off: true });
  // the level of an adventure that is on the shelf: in the save and in the moment that is kept with it
  const put = () => { if (m.state) { const s = JSON.parse(m.state); s.diff = m.diff; s.sliders = m.sliders; m.state = JSON.stringify(s); } app.saves.write(L.slot, m); };
  const tog = (t, k, note, head) => ({ t, note, head: head && `<b>${head}</b>`, get: () => S[k], say: (v) => (v ? 'On' : 'Off'), set: () => { S[k] = !S[k]; app.changed(k); } });
  const items = () => [
    ...(m ? [plain(`Today: ${time((m.days || {})[day()])}. In all: ${time(m.played)}. A sitting is about ten minutes; the game says so at the end of every chapter.`, 'Time played'),
      { t: 'A reminder', note: 'The Keeper says when this much time has gone by. He never stops the game.', get: () => S.remind, say: (v) => (v ? `after ${v} minutes` : 'never'), set: (d) => { const l = [0, 10, 20, 30, 45, 60]; S.remind = l[(Math.max(0, l.indexOf(S.remind)) + d + l.length) % l.length]; app.changed('remind'); } },
      { head: '<b>How hard</b>', t: 'Difficulty', note: 'The story is the same on all three.', get: () => m.diff, say: (v) => SAY[v], set: (d) => { m.diff = LEVELS[(LEVELS.indexOf(m.diff) + d + 3) % 3]; put(); } },
      ...Object.keys(PART).map((k) => ({ t: PART[k], note: 'This one part easier or harder than the rest.', get: () => (m.sliders || {})[k] || '', say: (v) => SAY[v] || 'as above', set: (d) => { const l = ['', ...LEVELS], i = (l.indexOf((m.sliders || {})[k] || '') + d + 4) % 4; m.sliders = { ...(m.sliders || {}) }; if (l[i]) m.sliders[k] = l[i]; else delete m.sliders[k]; put(); } }))] : [plain('Nobody has played yet. Time and difficulty are shown here once somebody has.', 'Time played')]),
    tog('Gentler shadows', 'gentle', "The dragon's visit in Frostpeak and the dark in the Caverns are shorter and brighter. This page is named before both.", 'What might be frightening'), tog('Round spiders', 'roundSpiders', 'Turns the many-legged ticklers into fluffy balls with eyes.'), tog('Tell me before a dark place', 'warn', 'Before two chapters the game says to a grown-up what is coming.'),
    plain('One to four, on one screen. Another controller presses A, or a finger touches "Join". A small child can be the firefly instead: one stick, one button, and nothing can happen to them.', 'Players'),
    { head: '<b>Saves</b>', t: 'Save to a file', note: 'To take an adventure from the Mac to the iPad, or to keep a copy.', do: () => app.toFile() }, { t: 'Bring in a file', do: () => app.fromFile() }, ...(mac ? [{ ...tog('Keep a copy on the Mac', 'macCopy', 'The Mac that shows this game keeps the newest save too, so the iPad can go on where the Mac stopped. Turn it on on both.'), set: async () => { S.macCopy = !S.macCopy; app.changed('macCopy'); if (S.macCopy) { await app.copy.bring(app.saves); for (const s of await app.saves.list()) if (s.data) await app.copy.send(s.data); } } }] : []), plain(mac ? 'Everything stays in this house. Nothing is sent anywhere else.' : 'Everything stays on this machine. Nothing is sent anywhere.'),
    plain('The voices of the four heroes are stand-ins until the family records its own. The Keeper, Renee, the dragon and everybody else were made with Fish Audio.', 'Voices'),
    { t: 'Credits and licenses', do: () => licenses(app) }, { t: 'Back', do: () => app.menus.pop() },
  ];
  return app.menus.push({ title: 'For grown-ups', cls: 'mid', bg: 'assets/ui/title.webp', list: 'list wide', items, first: m ? 1 : 0, closed: () => app.savePrefs() });
}
