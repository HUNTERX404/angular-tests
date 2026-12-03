import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Serve the already-built, browser-only demos. No external service or database.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projects = [{ name: 'test-material', port: 4200 }, { name: 'test-spartan', port: 4201 }];
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
for (const project of projects) {
  project.directory = path.join(root, project.name, 'dist', project.name, 'browser');
  project.index = ['index.html', 'index.csr.html'].find(name => existsSync(path.join(project.directory, name)));
  if (!project.index) { console.error(`Missing build for ${project.name}. Run npm run build from the workspace root first.`); process.exit(1); }
}
const servers = [];
for (const project of projects) {
  const server = createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const candidate = path.resolve(project.directory, '.' + pathname);
      const relative = path.relative(project.directory, candidate);
      if (relative.startsWith('..') || path.isAbsolute(relative)) { res.writeHead(403); res.end(); return; }
      let filename = candidate;
      try { if (!(await stat(filename)).isFile()) filename = path.join(project.directory, project.index); }
      catch { if (path.extname(pathname)) { res.writeHead(404); res.end('Asset not found'); return; } filename = path.join(project.directory, project.index); }
      res.writeHead(200, { 'Content-Type': mime[path.extname(filename)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      if (req.method === 'HEAD') { res.end(); return; }
      const stream = createReadStream(filename);
      stream.on('error', () => res.destroy()); stream.pipe(res);
    } catch { res.writeHead(400); res.end('Bad request'); }
  });
  server.on('error', error => {
    console.error(`${project.name}: ${error.message}. Stop any dev server using port ${project.port}.`);
    for (const active of servers) active.close();
    process.exitCode = 1;
  });
  servers.push(server);
  server.listen(project.port, '127.0.0.1', () => console.log(`${project.name}: http://localhost:${project.port}/guide`));
}
function shutdown() { for (const server of servers) server.close(); }
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
