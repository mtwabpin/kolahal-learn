#!/usr/bin/env node
// Shows out/ under a folder, as GitHub Pages does: node tools/serve.mjs [port].
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { ROOT } from './data.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml' };
/** Gives { url, close, asked }: asked is what was asked for. */
export function serve({ dir = join(ROOT, 'out'), under = '/learn/', port = 0 } = {}) {
  const asked = [];
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    asked.push(path);
    let file = join(dir, normalize(path.slice(under.length - 1)));
    if (path.startsWith(under) && existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { response.writeHead(301, { location: `${path}/` }).end(); return; }
      file = join(file, 'index.html');
    }
    const there = path.startsWith(under) && existsSync(file);
    if (!there) file = join(dir, '404.html');
    response.writeHead(there ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' });
    createReadStream(file).pipe(response);
  });
  return new Promise((good) => server.listen(port, '127.0.0.1', () => good({ url: `http://localhost:${server.address().port}${under}`, asked, close: () => new Promise((r) => { server.close(r); server.closeAllConnections(); }) })));
}
if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) console.log((await serve({ port: Number(process.argv[2] ?? 8080) })).url);
