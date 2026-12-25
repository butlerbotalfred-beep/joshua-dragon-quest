// A page of the game in the browser of this machine, for every check that needs one. Software drawing: it says nothing about speed.
import { createRequire } from 'node:module'; import { serve } from './serve.mjs';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(process.execPath.replace(/bin\/node$/, 'lib/node_modules/playwright')); }
export const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--mute-audio'];
export async function open({ w = 640, h = 360, settings = {}, args = [], touch = false, more = [] } = {}) {
  const server = await serve({ port: 0, host: '127.0.0.1', more }), port = server.port;
  const browser = await pw.chromium.launch({ args: [...ARGS, ...args] }), ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch }), errors = [];
  await ctx.addInitScript((s) => { if (!localStorage.getItem('rdr-longform-v1:settings')) localStorage.setItem('rdr-longform-v1:settings', JSON.stringify(s)); }, { quality: 'low', ...settings });
  const page = await ctx.newPage(); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => errors.push(e.message + ' ' + (e.stack || '').split('\n')[1])); page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname); });
  return { page, ctx, errors, url: `http://127.0.0.1:${port}/`, close: async () => { await browser.close(); server.close(); } };
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const tap = async (page, key, ms = 90) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await page.waitForTimeout(ms); };
export const until = (page, f, s = 60, arg) => page.waitForFunction(f, arg, { timeout: s * 1000, polling: 100 });
// time goes by as fast as the machine can count it, everything but the drawing included
export const quick = (page, secs) => page.evaluate(async (n) => { app.playing = true; const run = app.frame, inp = () => [{ mx: 0, my: 0, lx: 0, ly: 0, a: 0, b: 0, x: 0, y: 0, menu: {} }]; app.frame = () => 0; for (let k = 0; k < n * 30 && app.playing && !app.menus.open; k++) { app.tick(1 / 30, inp()); if (k % 60 === 0) await new Promise((q) => setTimeout(q)); } app.frame = run; app.last = performance.now(); requestAnimationFrame(app.frame); }, secs);
