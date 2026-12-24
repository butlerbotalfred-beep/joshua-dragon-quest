// Which chapter comes after which. Everywhere it is the next one, except in the Watch City: its three towers may be taken in any order, and after each of them the family is back in the square.
import { chapters as PLAN } from '../../data/all.js';
export const STORY = PLAN.map((c) => c.id).filter((id) => !/^s/.test(id));
export const TOWERS = ['5.2', '5.3', '5.4'], SQUARE = '5.1', BEYOND = '5.5';
// story is what the family has decided so far; done is the list of finished chapters. Writes down which lamps are lit
export function follows(id, done, story) {
  const nx = STORY[STORY.indexOf(id) + 1] || null; story.square = 0; if (id === SQUARE) return TOWERS.includes(story.tower) ? story.tower : '5.2'; if (id === '5.3') return nx;
  if (!TOWERS.includes(id) && id !== '5.35') return nx; story.lamps = TOWERS.filter((t) => done.includes(t) || t === id); if (story.lamps.length === TOWERS.length) return BEYOND; story.square = 1; return SQUARE;
}
