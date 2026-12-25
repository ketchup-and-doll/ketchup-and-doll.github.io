/** 本機預覽：node serve.mjs → http://localhost:8090（只有這台電腦看得到）*/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'site'), PORT = +process.env.PORT || 8090;
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };
http.createServer((q, r) => {
  let f;
  try { f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400).end(); return; }
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!q.url.split('?')[0].endsWith('/')) { r.writeHead(301, { location: q.url.split('?')[0] + '/' }).end(); return; }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) { r.writeHead(404, { 'content-type': TYPE['.html'] }).end(fs.readFileSync(path.join(ROOT, '404.html'))); return; }
  const n = fs.statSync(f).size, h = { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
  const m = q.headers.range?.match(/^bytes=(\d+)-(\d*)$/);   // Safari 放影片一定要分段
  if (m && +m[1] < n) { const a = +m[1], b = Math.min(n - 1, m[2] ? +m[2] : n - 1); r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); return; }
  r.writeHead(200, { ...h, 'content-length': n });
  fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
