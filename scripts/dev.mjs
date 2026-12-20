// Pixel, served from this repository on your computer: `npm run dev`, then open http://localhost:5173.
// Besides serving the files, it lets the tools write presets.json (the presets everyone in the repo shares): saving a
// preset in Pixel writes it there, and committing that file shares it.
import http from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PRESETS = join(root, 'presets.json');
const port = +process.env.PORT || 5173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.obj': 'text/plain', '.wasm': 'application/wasm' };

// a preset as the tools send it: a name and its settings (plain values only)
const clean = list => (Array.isArray(list) ? list : []).filter(p => p && typeof p.name === 'string' && p.name.trim() && p.params && typeof p.params === 'object')
  .map(p => ({ name: p.name.trim().slice(0, 80), tool: typeof p.tool === 'string' ? p.tool : 'pixel', params: JSON.parse(JSON.stringify(p.params)) }));

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/presets') {
      if (req.method === 'GET') { res.writeHead(200, { 'content-type': TYPES['.json'] }); return res.end(await readFile(PRESETS).catch(() => '{"presets":[]}')); }
      if (req.method === 'PUT') {
        let body = ''; for await (const c of req) { body += c; if (body.length > 60e6) throw new Error('too big'); }
        const presets = clean(JSON.parse(body).presets);
        await writeFile(PRESETS, JSON.stringify({ presets }, null, 2) + '\n');
        res.writeHead(200, { 'content-type': TYPES['.json'] }); return res.end(JSON.stringify({ ok: true, count: presets.length }));
      }
      res.writeHead(405); return res.end();
    }
    let path = normalize(join(root, decodeURIComponent(url.pathname)));
    if (!path.startsWith(root)) { res.writeHead(403); return res.end(); }
    if ((await stat(path).catch(() => null))?.isDirectory()) path = join(path, 'index.html');
    const data = await readFile(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch (e) { res.writeHead(e.code === 'ENOENT' ? 404 : 500); res.end(String(e.message || e)); }
}).listen(port, () => console.log(`Pixel: http://localhost:${port}  (los presets se guardan en presets.json)`));

// `npm run dev -- --pull` (or `node scripts/dev.mjs --pull`): every 15 s, brings in what was pushed to the branch that is
// checked out, so a page reloaded in the browser shows the latest work without touching the console. Fast-forward only:
// with local edits in the way it does nothing and says so, never overwriting them.
if (process.argv.includes('--pull')) {
  const { execFile } = await import('node:child_process');
  const { existsSync } = await import('node:fs');
  // (on Windows, right after Git is installed, the PATH a program was started with does not have it yet: its usual place)
  const GIT = ['C:\\Program Files\\Git\\cmd\\git.exe', 'C:\\Program Files (x86)\\Git\\cmd\\git.exe'].find(f => process.platform === 'win32' && existsSync(f)) || 'git';
  let last = '';
  const pull = () => execFile(GIT, ['pull', '--ff-only', '--quiet'], { cwd: root }, (err, out, errOut) => {
    const msg = err ? 'No se pudo traer lo nuevo: ' + String(errOut || err.message).trim().split('\n')[0] : '';
    if (msg && msg !== last) console.log(msg);
    if (!err) execFile(GIT, ['log', '-1', '--format=%h %s'], { cwd: root }, (e, o) => { const h = String(o).trim(); if (!e && h !== last) { if (last) console.log('Al día: ' + h); last = h; } });
    else last = msg;
  });
  pull(); setInterval(pull, 15000);
  console.log('Trayendo lo nuevo de la rama cada 15 s (--pull)');
}
