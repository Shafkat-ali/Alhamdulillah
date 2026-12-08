import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const port = Number(process.env.ALHAMDULILLAH_PORT || 4173);
const prefix = '/Alhamdulillah/';
const root = new URL('../dist/', import.meta.url);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
};

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname === '/') {
      response.writeHead(302, { Location: prefix }).end();
      return;
    }
    if (!pathname.startsWith(prefix)) throw new Error('Outside site path');
    const relative = decodeURIComponent(pathname.slice(prefix.length)) || 'index.html';
    if (relative.split('/').some(part => !/^[\w.-]+$/.test(part) || part === '..')) {
      throw new Error('Invalid asset path');
    }
    const body = await readFile(new URL(relative, root));
    response.writeHead(200, { 'Content-Type': mime[extname(relative)] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end('Page or asset not found.');
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + prefix));
