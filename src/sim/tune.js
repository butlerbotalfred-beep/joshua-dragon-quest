// Every number of the game comes through here, from data/tuning.json. Nothing else holds balance numbers.
import { tuning as T, foes as F } from '../../data/all.js';
export { T, F };
export const HEROES = ['joshua', 'daniel', 'vanessa', 'michael'];
export const LEVELS = ['easy', 'medium', 'hard'];
// which numbers belong to which of the five sliders in "Fine tune"
export const SLIDER = { damageTaken: 'fights', foeShell: 'fights', foeCount: 'fights', windUp: 'fights', tokens: 'fights', attackGap: 'fights', foeSpeed: 'fights', sameHeroFinish: 'fights', crackHeals: 'fights', sameOld: 'fights', stoneChip: 'fights', familyHurt: 'fights', dodgeSafe: 'fights', perfectWindow: 'fights', handTime: 'fights', lastStands: 'fights', vigorBack: 'fights', bossActSeconds: 'fights', bossMoves: 'fights', aimHelp: 'fights', marksLife: 'fights', hintSeconds: 'puzzles', puzzleSteps: 'puzzles', jumpHelp: 'jumping', timers: 'clocks', rideHelp: 'clocks', familyShare: 'family', familyThink: 'family', simpleControls: 'fights' };
// s.clocks: how much longer this family likes its clocks to run
export const dv = (s, key) => { const own = s.trial && T.trial[s.diff], v = own && own[key] !== undefined ? own[key] : T.difficulty[s.sliders[SLIDER[key]] || s.diff][key]; return key === 'timers' ? v * (s.clocks || 1) : v; }; // some of them are words or lists
export const giftOf = { joshua: ['dash', 'windRun'], daniel: ['spark', 'littleSun'], vanessa: ['frost', 'icePath'], michael: ['slam', 'lift'] };
export const dragonOf = { joshua: 'gale', daniel: 'greatFlame', vanessa: 'greatFreeze', michael: 'mightyPush' };
export const pairMove = (a, b) => Object.keys(T.together).find((k) => { const p = T.together[k].pair; return p && p.includes(a) && p.includes(b); });
// element: what a touch feels like to a gate, a lamp or a foe
export const ELEMENT = { spark: 'fire', littleSun: 'fire', greatFlame: 'fire', comet: 'fire', frost: 'cold', icePath: 'cold', greatFreeze: 'cold', iceBlock: 'heavy', slam: 'heavy', throw: 'heavy', mightyPush: 'heavy', dash: 'fast', windRun: 'fast', gale: 'wind' };
