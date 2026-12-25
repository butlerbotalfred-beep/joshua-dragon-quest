// What belongs to this machine and these hands, not to one save: how it looks, sounds and is held.
import { NAME } from './save.js';
export const DEFAULTS = {
  quality: 'auto', volume: { voice: 1, music: .7, world: .85, sudden: .8 }, night: false, mono: false,
  captions: true, captionSize: 1, captionBack: .55, ui: 1, contrast: false, bright: 1,
  shake: 1, blur: true, grain: true, lean: true, chase: 'front', calm: false, goalAlways: false,
  speed: 1, clocks: 1, holdToTap: false, simple: 'auto', rumble: .8, look: 1, invertY: false, dead: .2,
  steady: false, hand: 'both', gentle: false, macCopy: false, roundSpiders: false, warn: true, remind: 0, speakMenus: true, binds: { pad: null, keys: null, touch: null }, other: { pad: null, keys: null, touch: null }, second: false,
};
const merge = (d, o) => { const r = Array.isArray(d) ? [...d] : { ...d }; if (!o || typeof o !== 'object') return r; for (const k in d) if (k in o) r[k] = d[k] && typeof d[k] === 'object' ? merge(d[k], o[k]) : d[k] === null || typeof o[k] === typeof d[k] ? o[k] : d[k]; return r; };
export function loadSettings(ls) { try { return merge(DEFAULTS, JSON.parse(ls.getItem(NAME + ':settings') || 'null')); } catch { return merge(DEFAULTS, null); } }
export function saveSettings(ls, s) { try { ls.setItem(NAME + ':settings', JSON.stringify(s)); return true; } catch { return false; } }
