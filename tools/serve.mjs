// The Mac's small server: sends the game to this machine and to the iPad on the same home network. No dependencies.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const SHOWN = ['index.html', 'timed.html', 'bench.html', 'manifest.webmanifest', 'src', 'data', 'assets', 'vendor'];
const homeOnly = (a) => { const ip = String(a || '').replace('::ffff:', ''); return ip === '::1' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip) || /^f[cde]/i.test(ip); };
export function serve({ port = 8080, host = '0.0.0.0', root = ROOT, perf = path.join(root, 'evidence', 'perf'), saves = null, more = [] } = {}) {
  const small = new Map(), log = [];
  const server = http.createServer((req, res) => {
    if (!homeOnly(req.socket.remoteAddress)) { res.writeHead(403); return res.end(); }
    let rel; try { rel = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
    if (req.method === 'POST') return take(req, res, rel);
    if (rel === '/copy/' && saves) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify(fs.existsSync(saves) ? fs.readdirSync(saves).filter((f) => /^rdr-longform-v1-\d+\.json$/.test(f)) : [])); }
    if (rel.startsWith('/copy/') && saves) { const f = path.join(saves, path.basename(rel)); return fs.readFile(f, (e, b) => { res.writeHead(e ? 404 : 200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(e ? '{}' : b); }); }
    if (rel === '/') rel = '/index.html'; const file = path.normalize(path.join(root, rel)), top = path.relative(root, file).split(path.sep)[0];
    if (!file.startsWith(root + path.sep) || !SHOWN.includes(top) && !more.includes(top)) { res.writeHead(404); return res.end('not here'); }
    fs.stat(file, (e, st) => {
      if (e || !st.isFile()) { log.push([404, rel]); res.writeHead(404); return res.end('not here'); }
      const ext = path.extname(file).toLowerCase(), tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, h = { 'content-type': TYPES[ext] || 'application/octet-stream', etag: tag, 'cache-control': 'no-cache', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' };
      if (req.headers['if-none-match'] === tag) { res.writeHead(304, h); return res.end(); }
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (m && (m[1] || m[2])) { let a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; if (a > b || a >= st.size) { res.writeHead(416, { 'content-range': 'bytes */' + st.size }); return res.end(); } res.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${st.size}`, 'content-length': b - a + 1 }); return fs.createReadStream(file, { start: a, end: b }).pipe(res); }
      if (/\.(html|js|mjs|css|json|svg|webmanifest)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) { const id = file + tag; let z = small.get(id); if (!z) { z = zlib.gzipSync(fs.readFileSync(file), { level: 6 }); small.set(id, z); } log.push([200, rel, z.length]); res.writeHead(200, { ...h, 'content-encoding': 'gzip', 'content-length': z.length, vary: 'accept-encoding' }); return res.end(z); }
      log.push([200, rel, st.size]); res.writeHead(200, { ...h, 'content-length': st.size }); fs.createReadStream(file).pipe(res);
    });
  });
  function take(req, res, rel) {
    const parts = []; let n = 0; req.on('data', (d) => { n += d.length; if (n > 5e6) { res.writeHead(413); res.end(); req.destroy(); } else parts.push(d); });
    req.on('end', () => { if (n > 5e6) return; const text = Buffer.concat(parts).toString('utf8'); let o; try { o = JSON.parse(text); } catch { res.writeHead(400); return res.end(); }
      const name = path.basename(rel).replace(/[^a-z0-9._-]/gi, '').slice(0, 60);
      if (rel.startsWith('/perf/') && name) { fs.mkdirSync(perf, { recursive: true }); fs.writeFileSync(path.join(perf, `${name}-${Date.now()}.json`), JSON.stringify(o, null, 1)); res.writeHead(200); return res.end('{"ok":true}'); }
      if (rel.startsWith('/copy/') && saves && /^rdr-longform-v1-\d{1,16}\.json$/.test(name)) { if (!fs.existsSync(path.join(saves, name)) && fs.existsSync(saves) && fs.readdirSync(saves).length >= 40) { res.writeHead(507); return res.end(); } fs.mkdirSync(saves, { recursive: true }); fs.writeFileSync(path.join(saves, name + '.new'), text); fs.renameSync(path.join(saves, name + '.new'), path.join(saves, name)); res.writeHead(200); return res.end('{"ok":true}'); }
      res.writeHead(404); res.end(); });
  }
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, host, () => ok({ server, log, port: server.address().port, url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) })); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = +(process.env.PORT || 8080), s = await serve({ port, saves: path.join(ROOT, 'evidence', 'saves') });
  console.log(`The Royal Dragon Rescue is ready.\n  On this machine:  http://localhost:${s.port}/`); for (const l of Object.values(os.networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`  On the iPad:      http://${a.address}:${s.port}/`); console.log('Leave this window open while you play. Close it to stop.');
}
