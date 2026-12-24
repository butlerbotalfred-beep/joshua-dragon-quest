// Guardian Trials on the screen: who would like to play, what the rule is, how it is going, and the leaves beside your name.
import { TRIALS, GUARD, LINE, goalText, reached } from '../sim/trial.js';
import { HEROES } from '../sim/tune.js';
import { el } from './hud.js'; import { icon } from './icons.js';
const CALL = { bear: ['He would like to play.', 'He has pushed three stones into a row and is sitting behind them, looking pleased.'], vine: ['It would like to play.', 'Three leaves are held out, one after the other. The third one is pulled away again when you reach for it.'], golem: ['He would like to play.', 'He has drawn three lines in the ash with one finger, very straight.'], yeti: ['He would like to play.', 'He holds up three fingers, and then lays one of them against his lips.'], gargoyle: ['She would like to play.', 'She does not say so. She has cleared the snow from exactly three roofs.'] };
// what a guardian does when all three have been done
const RESPECT = { bear: 'He pushes the honey across to you. All of it.', vine: 'It bows. Eleven of its arms do it, and then, a little late, the twelfth.', golem: 'He draws one more line in the ash, and puts your four names on it.', yeti: 'He takes off a hat he is not wearing.', gargoyle: 'She says that it was adequate. She has never said that to anybody.' };
export const leaves = (got, n = 3) => `<span class="leaves">${Array.from({ length: n }, (_, i) => `<i class="${got && got[i] ? 'y' : ''}">${icon('leaf')}</i>`).join('')}</span>`;
export const guards = (m) => Object.entries(GUARD).filter(([, [ch]]) => (m.done || []).includes(ch));
export const count = (m) => Object.values(m.trials || {}).reduce((a, t) => a + t.got.filter(Boolean).length, 0);
// the three of one guardian
export function trials(app, of) {
  const m = app.me, L = TRIALS.filter((t) => t.of === of), T = m.trials || {};
  app.menus.push({ cls: 'mid trials', bg: app.picture(GUARD[of][0]), title: `<small>${GUARD[of][1]}</small>${CALL[of][0]}`, text: CALL[of][1], items: L.map((R) => ({ t: R.name, sub: `${R.rule}${R.diff === 'hard' ? ' On Hard.' : ''}<br>${R.goals.map((q, i) => `<em class="${T[R.id] && T[R.id].got[i] ? 'y' : ''}">${icon('leaf')} ${goalText(q, R)}</em>`).join('')}`, do: () => app.trial(R) })) });
}
// after one has been played: what was reached, and what it was before
export function result(app, R, e, best) {
  const t = Math.round(e.t), again = { t: 'Once more', do: () => app.trial(R) }, L = TRIALS.filter((q) => q.of === R.of), nx = L[L.indexOf(R) + 1];
  app.menus.push({ cls: 'mid trials', bg: app.picture(GUARD[R.of][0]), title: `<small>${GUARD[R.of][1]}</small>${R.name}`, back: false, html: `<div class="won">${R.goals.map((q, i) => `<p class="${e.got[i] ? 'y' : ''}">${icon('leaf')} ${goalText(q, R)}</p>`).join('')}<small>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}, ${e.hits} blow${e.hits === 1 ? '' : 's'} taken${best ? `. Your best is ${Math.floor(best / 60)}:${String(Math.round(best) % 60).padStart(2, '0')}` : ''}</small>${L.every((q) => app.me.trials[q.id]) ? `<em>${RESPECT[R.of]}</em>` : ''}</div>`, items: [...(e.got.every(Boolean) ? [] : [again]), ...(nx ? [{ t: 'The next one', do: () => app.trial(nx) }] : []), ...(e.got.every(Boolean) ? [again] : []), { t: 'Back to the map', do: () => app.toMap() }] });
}
// the small board at the top while it is going on
const NAME = { joshua: 'Joshua', daniel: 'Daniel', vanessa: 'Mama', michael: 'Dad' }, clock = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
export class Board {
  constructor(hud) { this.hud = hud; this.e = el('trial'); hud.e.append(this.e); this.was = ''; this.flash = 0; }
  update(g, dt) {
    const T = g.s.trial, R = g.def.trial; if (!T || !R) { if (this.was) { this.was = ''; this.e.className = 'trial'; } return; } this.flash = Math.max(0, this.flash - dt); const left = R.kind === 'clock' || R.kind === 'hold' ? R.secs - T.t : 0, got = reached(R, T), still = got.map((q, i) => (R.goals[i][0] === 'done' ? !!T.won : q)); let mid = '';
    if (R.kind === 'four') mid = HEROES.map((h) => `<b class="${(T.by[h] || 0) >= R.n ? 'y' : ''}"><img alt="" src="assets/ui/${h}.webp">${T.by[h] || 0}</b>`).join(''); else if (T.of) mid = `<b>${T.n}</b> of ${T.of}`; else if (left) mid = `<b>${clock(left)}</b>`; else if (R.kind === 'hits') mid = `<b>${T.hits}</b> of ${R.n} hits`;
    const key = [T.id, mid, still.join(''), T.t < 7, Math.floor(R.kind === 'clock' || R.kind === 'hold' ? 0 : T.t), this.flash > 0, T.last].join('|'); if (key !== this.was) { this.was = key; this.e.className = `trial on${this.flash > 0 ? ' flash' : ''}`; this.e.innerHTML = `<h4>${R.name}</h4><div>${mid}${R.kind === 'turns' && T.last ? `<img class="last" alt="${NAME[T.last]}" src="assets/ui/${T.last}.webp">` : ''}${leaves(still)}${left ? '' : `<small>${clock(T.t)}</small>`}</div>${R.kind === 'quiet' ? '<div class="loud"><i></i></div>' : ''}${T.t < 7 ? `<p>${R.rule}</p>` : ''}`; this.bar = this.e.querySelector('.loud i'); }
    if (this.bar) { this.bar.style.width = Math.min(100, T.loud / LINE * 80) + '%'; this.bar.classList.toggle('hot', T.loud > LINE * .75); }
  }
  events(list) { for (const e of list) if (e.e === 'trialpoint') this.flash = .35; else if (e.e === 'trialbreak' || e.e === 'triallost') this.hud.toast(`<b>${{ turns: 'The same one twice. From the beginning.', loud: 'Too loud. Again, on softer feet.', time: 'Too late. Once more?', hits: 'One too many. Again.' }[e.why] || 'Again.'}</b>`, 3); }
}
