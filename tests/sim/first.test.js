import test from 'node:test'; import assert from 'node:assert/strict';
import { First } from '../../src/ui/first.js'; import { novice } from '../../tools/novice.mjs';
test('somebody who presses only what is on the screen gets through the prologue', async () => {
  const taught = {}, r = await novice('0', { taught }); assert.equal(r.stuck, ''); assert.ok(r.done);
  for (const k of ['move:Walk', 'look:Look around', 'a:Jump', 'rb:Use it', 'x:Strike']) assert.ok(r.seen[k] > 0, k + ' was never shown');
});
test('nobody is taught twice', async () => {
  const taught = { move: 99, look: 9, jump: 9, strike: 9, dodge: 9, other: 99 }, F = new First(taught); assert.equal(F.fresh('use'), true); taught['do:use'] = 1; assert.equal(F.fresh('use'), false);
  const r = await novice('0', { taught: { ...taught } }); assert.equal(r.seen['move:Walk'], undefined); assert.equal(r.seen['x:Strike'], undefined);
});
