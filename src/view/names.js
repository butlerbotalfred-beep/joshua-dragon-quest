// A name stands for one thing in the whole game: the kit of a later place must not quietly replace a piece of an earlier one.
export const names = (of) => new Proxy({}, { set(t, k, v) { if (k in t) throw new Error(`two kits both make a ${of} called ${String(k)}`); t[k] = v; return true; } });
