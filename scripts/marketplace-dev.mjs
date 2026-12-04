import { watch } from 'node:fs';
import { readFile, realpath } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../marketplace/', import.meta.url)));
const editions = ['publication', 'classifieds', 'storefront'];
const base = '/marketplace/';
const reloadPath = base + '__reload';
const port = Number(process.env.MARKETPLACE_PORT ?? 4174);
const clients = new Set();
const media = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};
const clientScript = '<script>new EventSource("' + reloadPath +
  '").addEventListener("reload", () => location.reload());</script>';
const inRoot = path => path.startsWith(root + sep);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('MARKETPLACE_PORT must be an integer between 1 and 65535.');
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET') return res.writeHead(405, {Allow: 'GET'}).end();
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    return res.writeHead(400).end('Invalid URL');
  }
  if (pathname === '/' || pathname === base) {
    return res.writeHead(302, {Location: base + 'publication/'}).end();
  }
  if (pathname === reloadPath) {
    res.writeHead(200, {'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache'});
    res.write(': connected\n\n');
    clients.add(res);
    res.once('close', () => clients.delete(res));
    return;
  }
  if (!pathname.startsWith(base)) return res.writeHead(404).end('Not found');
  const relative = pathname.slice(base.length) + (pathname.endsWith('/') ? 'index.html' : '');
  const target = resolve(root, relative);
  if (!inRoot(target)) return res.writeHead(404).end('Not found');
  try {
    const file = await realpath(target);
    if (!inRoot(file)) return res.writeHead(404).end('Not found');
    const extension = extname(file);
    const type = media[extension];
    if (!type) return res.writeHead(404).end('Not found');
    const body = extension === '.html'
      ? (await readFile(file, 'utf8')).replace('</body>', clientScript + '</body>')
      : await readFile(file);
    res.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

let timer;
const watcher = watch(root, {recursive: true}, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    for (const client of clients) client.write('event: reload\ndata: changed\n\n');
  }, 120);
});

server.on('error', error => {
  watcher.close();
  console.error(error.code === 'EADDRINUSE'
    ? 'Port ' + port + ' is in use. Set MARKETPLACE_PORT to select another port.'
    : error.message);
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  for (const edition of editions) console.log(edition + '  http://127.0.0.1:' + port + base + edition + '/');
  console.log('Live reload is on for changes inside marketplace/.');
});
