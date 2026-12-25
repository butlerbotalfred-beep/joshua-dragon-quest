// The two bookmarked views of every chapter, and what they weigh.
//   npm run frames -- 1.4 2.5          pictures at 1920 x 1080 on High into evidence/frames/, weights on High and Medium
//   npm run frames -- all --weigh      weights only, drawn small (much faster)
// Draw calls and triangles are those of a whole picture with its shadows and after-effects. Software drawing says nothing about speed.
import fs from 'node:fs'; import path from 'node:path'; import { open } from './browser.mjs'; import { record, root } from './record.mjs'; import { READY } from '../src/chapters/index.js';
const a = process.argv.slice(2), light = a.includes('--weigh'), ids = a.includes('all') ? READY : a.filter((x) => READY.includes(x)), VIEWS = ['wide', 'play'], LIMIT = { high: { calls: 250, tris: 1.5e6, mb: 600 }, medium: { calls: 150, tris: 7e5, mb: 300 } };
if (!ids.length) { console.log('npm run frames -- <chapter ...> | all [--weigh]'); process.exit(1); }
const o = await open(), jobs = ids.flatMap((id) => VIEWS.map((view) => ({ id, view }))), got = {}, dir = path.join(root, 'evidence/frames'); fs.mkdirSync(dir, { recursive: true });
async function one({ id, view }) {
  const big = !light, page = await o.ctx.newPage(), bad = []; await page.setViewportSize(big ? { width: 1920, height: 1080 } : { width: 640, height: 360 }); page.on('pageerror', (e) => bad.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') bad.push(m.text().slice(0, 200)); });
  try {
    await page.goto(`${o.url}?ch=${id}&view=${view}&canvas=1&quality=high`); await page.waitForFunction('window.done', null, { timeout: 240000 });
    if (big) { const d = await page.evaluate(() => (window.grab ? window.grab() : document.querySelector('canvas').toDataURL('image/jpeg', .9))); fs.writeFileSync(path.join(dir, `${id}-${view}.jpg`), Buffer.from(d.split(',')[1], 'base64')); await page.setViewportSize({ width: 640, height: 360 }); }
    for (const quality of ['high', 'medium']) {
      const w = await page.evaluate((q) => {
        const v = window.view, S = v.screen; if (q !== 'high') { S.quality = q; v.apply(); S.build(); S.setLook(S.look); for (const b of Object.values(v.kit.batches)) b.eye = null; v.update(1 / 60, 1, true); }
        const seen = new Set(); let bytes = 0; v.scene.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const k in m) { const t = m[k]; if (t && t.isTexture && !seen.has(t.source.uuid)) { seen.add(t.source.uuid); const s = t.image || {}; bytes += (s.width || 0) * (s.height || 0) * 4 * (t.generateMipmaps ? 4 / 3 : 1); } } });
        // where shadows are drawn for every second picture only, what counts is the middle of two pictures; the heavier one is written down too
        let i = window.info, most; if (q !== 'high') { const a = v.info(); v.update(1 / 60, 1, true); const b = v.info(); i = { calls: Math.round((a.calls + b.calls) / 2), tris: Math.round((a.tris + b.tris) / 2) }; most = { calls: Math.max(a.calls, b.calls), tris: Math.max(a.tris, b.tris) }; }
        return { calls: i.calls, tris: i.tris, most, programs: S.r.info.programs.length, mb: Math.round(bytes / 1048576) };
      }, quality);
      const L = LIMIT[quality]; ((got[id] = got[id] || {})[quality] = got[id][quality] || {})[view] = w; w.ok = !bad.length && w.calls <= L.calls && w.tris <= L.tris && w.mb <= L.mb; if (bad.length) w.errors = bad.slice(0, 3);
      console.log((w.ok ? 'ok   ' : 'NO   ') + `${id}-${view}`.padEnd(11) + quality.padEnd(7) + String(w.calls).padStart(5) + ' calls ' + (w.tris / 1e6).toFixed(2).padStart(5) + ' M triangles ' + String(w.mb).padStart(4) + ' MB' + (bad.length ? '  ' + bad[0] : ''));
    }
  } catch (e) { console.log(`NO   ${id}-${view} ${String(e.message).split('\n')[0]} ${bad[0] || ''}`); }
  await page.close();
}
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await one(jobs.shift()); }));
for (const id of ids) { const g = got[id] || {}, all = ['high', 'medium'].flatMap((q) => VIEWS.map((v) => g[q] && g[q][v])); record(`weight/${id}`, { id, limits: LIMIT, ...g, note: 'texture memory is worked out from the size of the pictures; thinking time is measured by the bots' }, [{ row: `weight/${id}`, status: all.every((w) => w && w.ok) ? 'pass' : 'fail', by: 'measure', note: all.filter(Boolean).map((w) => `${w.calls}/${(w.tris / 1e6).toFixed(2)}M`).join(' ') }]); }
await o.close(); process.exit(0);
