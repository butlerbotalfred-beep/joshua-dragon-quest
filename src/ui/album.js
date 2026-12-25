// The album: small photographs of the family's own adventure, taken by the game in its scenes or by a player. They stay on this machine,
// beside the saves and never in them.
import { NAME, idbStore } from '../core/save.js';
const W = 640, H = 360, MOST = 220, PER = 4; // size of a picture, pictures in all, pictures the game takes by itself in one chapter
const FIRST = 3.5, AGAIN = 1.2, DARK = 16; // seconds into a scene; seconds until the next try; a picture darker than this is not kept
export class Album {
  constructor(store) { this.store = store; this.slot = 0; this.list = []; this.wait = 0; this.seen = ''; }
  static async open() { return new Album(await idbStore()); }
  key(n) { return `${NAME}:album${this.slot}:${n}`; }
  async use(slot) { this.slot = slot; this.list = []; if (!this.store) return; try { this.list = JSON.parse(await this.store.get(this.key('list')) || '[]'); } catch { this.list = []; } }
  async clear(slot) { if (!this.store) return; await this.use(slot); for (const p of this.list) try { await this.store.del(this.key(p.n)); } catch { /* gone already */ } this.list = []; try { await this.store.del(this.key('list')); } catch { /* the same */ } }
  // looks at what has just been drawn; must run right after the drawing
  take(canvas, about) {
    if (!this.store || this.list.length >= MOST) return false; const c = this.c || (this.c = Object.assign(document.createElement('canvas'), { width: W, height: H })), x = c.getContext('2d', { willReadFrequently: true }), k = Math.max(W / canvas.width, H / canvas.height), w = canvas.width * k, h = canvas.height * k;
    x.drawImage(canvas, (W - w) / 2, (H - h) / 2, w, h); const d = x.getImageData(0, 0, W, H).data; let sum = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 97) { sum += d[i] + d[i + 1] + d[i + 2]; n += 3; } if (sum / n < DARK) return false;
    const p = { n: 1 + Math.max(0, ...this.list.map((q) => q.n)), t: Date.now(), ...about }; this.list.push(p); this.save(p.n, c.toDataURL('image/jpeg', .82)); return true;
  }
  async save(n, data) { try { await this.store.set(this.key(n), data); await this.store.set(this.key('list'), JSON.stringify(this.list)); } catch { this.list = this.list.filter((p) => p.n !== n); } }
  get(n) { return this.store ? this.store.get(this.key(n)) : null; }
  async drop(n) { this.list = this.list.filter((p) => p.n !== n); try { await this.store.del(this.key(n)); await this.store.set(this.key('list'), JSON.stringify(this.list)); } catch { /* it stays */ } }
  // by itself: once in a scene, a few times in a chapter
  watch(g, canvas, dt) {
    const c = g.s.scene, id = g.def.id; if (!c || !c.lock) { this.seen = ''; return; } if (this.seen === c.id) return; if (this.now !== c.id) { this.now = c.id; this.wait = FIRST; } if ((this.wait -= dt) > 0) return;
    if (this.list.some((p) => p.scene === c.id) || this.list.filter((p) => p.ch === id && !p.own).length >= PER) { this.seen = c.id; return; } if (this.take(canvas, { ch: id, scene: c.id })) this.seen = c.id; else this.wait = AGAIN;
  }
}
