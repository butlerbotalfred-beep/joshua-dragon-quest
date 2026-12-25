// Draws the round pictures of everybody: node tools/art/portraits.mjs michael vanessa …
import { writeFileSync, mkdirSync } from 'node:fs'; import { createRequire } from 'node:module'; import { serve } from '../serve.mjs';
const need = createRequire(import.meta.url); let pw; try { pw = need('playwright'); } catch { pw = need(process.execPath.replace(/bin\/node$/, 'lib/node_modules/playwright')); }
const { port, close } = await serve({ port: 0, host: '127.0.0.1', more: ['tools'] }); mkdirSync('assets/ui', { recursive: true }); const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all(process.argv.slice(2).map(async (who) => { const p = await b.newPage({ viewport: { width: 320, height: 320 } }); p.on('pageerror', (e) => console.log(who, e.message)); await p.goto(`http://127.0.0.1:${port}/tools/art/portraits.html?who=${who}`); await p.waitForFunction('window.done', null, { timeout: 60000 }); const d = await p.evaluate('window.picture'); writeFileSync(`assets/ui/${who}.webp`, Buffer.from(d.split(',')[1], 'base64')); await p.close(); }));
await b.close(); close();
