/**
 * Web server — serves the UI and conversion API.
 * Uses only Node.js built-in http module.
 */

import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { convert } from './converter';
import { Format } from './formatter';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export function startServer(port: number = 3463): void {
  const publicDir = path.join(__dirname, '..', 'public');

  const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    // API endpoint
    if (req.method === 'POST' && req.url === '/api/convert') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const { input, from, to, options } = JSON.parse(body);
          const result = convert(input, from as Format, to as Format, options || {});
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, result }));
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Unknown error';
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: message }));
        }
      });
      return;
    }

    // Static files
    let filePath = req.url === '/' ? '/index.html' : req.url || '/index.html';
    filePath = path.join(publicDir, filePath);

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });

  server.listen(port, () => {
    console.log(`csv-to-json web UI running at http://localhost:${port}`);
  });
}
