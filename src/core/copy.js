// The copy on the Mac: the small server in the house keeps the newest state of each adventure, so that a sitting begun on the Mac can go on on the iPad.
// Off until a grown-up turns it on. One file for each adventure, never for a place on the shelf, so two families of saves can't write over each other.
import { open, seal, NAME, SLOTS } from './save.js';
export const fileOf = (made) => `${NAME}-${made}.json`;
export class Copy {
  // ask(name) gives the text of a file, or of the list when there is no name; give(name, text) writes one. Both may fail.
  constructor(ask, give) { this.ask = ask; this.give = give; }
  async here() { try { return Array.isArray(JSON.parse(await this.ask(''))); } catch { return false; } }
  async send(data) {
    if (!(data.made > 0)) return false;
    try { const name = fileOf(data.made); let old = null; try { old = open(await this.ask(name)).data; } catch { /* not there yet */ } if (old && old.n > data.n) return false; await this.give(name, seal(data)); return true; } catch { return false; }
  }
  // what is newer over there comes here; an adventure this shelf does not know takes a free place, and nothing is pushed off
  async bring(saves) {
    let n = 0, names; try { names = JSON.parse(await this.ask('')); } catch { return 0; }
    for (const name of names) {
      let d; try { d = open(await this.ask(name)).data; } catch { continue; } if (!d || !(d.made > 0)) continue;
      const shelf = await saves.list(), same = shelf.find((s) => s.data && s.data.made === d.made), free = shelf.find((s) => s.empty && s.slot < SLOTS);
      if (same ? d.n > same.data.n : free) { await saves.write(same ? same.slot : free.slot, d); n++; }
    }
    return n;
  }
}
