// Saves. Three slots, the last three copies of each, in two places, every copy with its own checksum.
// A new copy goes over the oldest (or a damaged) one, never over the newest, so a page closed halfway loses only that try.
import { crc32 } from './crc.js';
export const NAME = 'rdr-longform-v1', VERSION = 1, SLOTS = 3, KEEP = 3;
// The old games' saves. They are only ever read.
export const OLD = ['royal_dragon_rescue_save_v1', 'joshua_dragon_quest_save_v1'];
const key = (slot, i) => `${NAME}:s${slot}:${i}`;

// each takes a save of the version before and returns one of its own version
export const UP = [(o) => ({ ...o, v: 1, found: o.found || {}, lessons: o.lessons || {}, worn: o.worn || {}, told: o.told || [], endings: o.endings || [] })];

export function seal(data) { const body = { ...data, v: VERSION }; delete body.check; return JSON.stringify({ ...body, check: crc32(JSON.stringify(body)) }); }
export function open(text) {
  if (typeof text !== 'string' || !text) return { bad: 'empty' };
  let o; try { o = JSON.parse(text); } catch { return { bad: 'damaged' }; }
  if (!o || typeof o !== 'object' || typeof o.check !== 'number') return { bad: 'damaged' };
  const { check, ...body } = o; if (crc32(JSON.stringify(body)) !== check) return { bad: 'damaged' };
  if (!(body.v >= 0)) return { bad: 'damaged' }; if (body.v > VERSION) return { bad: 'newer' };
  let r = body; for (let v = body.v; v < VERSION; v++) r = UP[v](r);
  return { data: r };
}

export class Saves {
  // stores: things with get(key), set(key, text) and del(key), which may be slow (promises) or quick
  constructor(stores, now = () => Date.now()) { this.now = now; this.stores = stores.filter(Boolean); this.trouble = ''; this.said = false; this.readonly = false; this.busy = Promise.resolve(); }
  async copies(store, slot) { const out = []; for (let i = 0; i < KEEP; i++) { let t = null; try { t = await store.get(key(slot, i)); } catch { out.push({ i, bad: 'blocked' }); continue; } out.push({ i, ...open(t) }); } return out; }
  // the newest good copy from either place
  async read(slot) {
    let best = null, damaged = false, newer = false, seen = false;
    for (const st of this.stores) for (const c of await this.copies(st, slot)) { if (c.bad === 'damaged') damaged = seen = true; else if (c.bad === 'newer') newer = seen = true; else if (c.data) { seen = true; if (!best || c.data.n > best.n) best = c.data; } }
    return { data: best, damaged, newer, empty: !seen };
  }
  async list() { const out = []; for (let i = 0; i < SLOTS; i++) out.push({ slot: i, ...(await this.read(i)) }); return out; }
  async latest() { const l = (await this.list()).filter((s) => s.data); return l.sort((a, b) => (b.data.n || 0) - (a.data.n || 0))[0] || null; }
  // one after another, so two quick saves can't cross
  write(slot, data) { const job = this.busy.then(() => this.writeNow(slot, data)); this.busy = job.catch(() => {}); return job; }
  async writeNow(slot, data) {
    if (this.readonly) return { ok: false, why: 'another tab' };
    let n = 0; const all = []; for (const st of this.stores) { const c = await this.copies(st, slot); all.push(c); for (const q of c) if (q.data) n = Math.max(n, q.data.n || 0); }
    // the clock is in the number, so a newer copy in a place that can't be read just now still counts as older than this one
    n = Math.max(n + 1, this.now()); const text = seal({ ...data, slot, n }); let good = 0;
    for (let k = 0; k < this.stores.length; k++) if (await this.put(this.stores[k], all[k], slot, text)) good++;
    this.trouble = good ? '' : 'none'; return { ok: good > 0, places: good, n };
  }
  async put(store, copies, slot, text) {
    const order = copies.filter((c) => c.bad !== 'newer' && c.bad !== 'blocked').sort((a, b) => (a.data ? a.data.n : -1) - (b.data ? b.data.n : -1));
    if (!order.length) return false; const k = key(slot, order[0].i);
    try { await store.set(k, text); return (await store.get(k)) === text; } catch { return false; }
  }
  async erase(slot) { for (const st of this.stores) for (let i = 0; i < KEEP; i++) try { await st.del(key(slot, i)); } catch { /* already gone */ } }
  toFile(data) { return seal(data); }
  fromFile(text) { return open(text); }
}

// ---- the browser's two places
export const localStore = (ls = globalThis.localStorage) => { try { if (!ls) return null; ls.getItem(NAME); return { get: (k) => ls.getItem(k), set: (k, t) => ls.setItem(k, t), del: (k) => ls.removeItem(own(k)) }; } catch { return null; } };
const own = (k) => { if (!k.startsWith(NAME)) throw new Error('not ours: ' + k); return k; };
export async function idbStore(idb = globalThis.indexedDB) {
  if (!idb) return null;
  try { const db = await new Promise((ok, no) => { const q = idb.open(NAME, 1); q.onupgradeneeded = () => q.result.createObjectStore('saves'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked')); setTimeout(() => no(new Error('slow')), 4000); });
    const run = (mode, f) => new Promise((ok, no) => { const t = db.transaction('saves', mode), q = f(t.objectStore('saves')); t.oncomplete = () => ok(q.result ?? null); t.onerror = t.onabort = () => no(t.error); });
    return { get: (k) => run('readonly', (s) => s.get(k)), set: (k, t) => run('readwrite', (s) => s.put(t, k)), del: (k) => run('readwrite', (s) => s.delete(own(k))) };
  } catch { return null; }
}
// the finished old game, if there was one: only to say hello
export function oldGame(ls = globalThis.localStorage) { for (const k of OLD) try { const t = ls.getItem(k); if (t) return { name: k, data: JSON.parse(t) }; } catch { /* unreadable: leave it alone */ } return null; }

// Two tabs: the first one keeps a light burning. The second sees it, asks, and does not write.
export class Tab {
  constructor(ls, now = () => Date.now(), id = String(Math.random()).slice(2)) { this.ls = ls; this.now = now; this.id = id; this.k = NAME + ':tab'; }
  other() { try { const o = JSON.parse(this.ls.getItem(this.k) || 'null'); return !!(o && o.id !== this.id && this.now() - o.t < 5000); } catch { return false; } }
  beat() { try { this.ls.setItem(this.k, JSON.stringify({ id: this.id, t: this.now() })); } catch { /* full: fine */ } }
  leave() { try { const o = JSON.parse(this.ls.getItem(this.k) || 'null'); if (o && o.id === this.id) this.ls.removeItem(this.k); } catch { /* fine */ } }
}
