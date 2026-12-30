'use strict';
const http = require('node:http');
const { exec } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs/promises');
const { validateRegistration } = require('./validation');

const PUBLIC_DIR = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', function onData(chunk) {
      size += chunk.length;
      if (size > 16 * 1024) {
        reject(new RangeError('Yêu cầu quá lớn (>16 KB).'));
        req.removeListener('data', onData);
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > 16 * 1024) return;
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('JSON không hợp lệ.')); }
    });
    req.on('error', reject);
  });
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function createAppServer({ delayMs = Number(process.env.SIMULATED_LATENCY_MS ?? 800) } = {}) {
  const latencyMs = Math.max(0, Math.min(5000, Number.isFinite(delayMs) ? delayMs : 800));
  let registrationCount = 0;
  const server = http.createServer(async (req, res) => {
    let url;
    try { url = new URL(req.url, 'http://localhost'); }
    catch { return sendJson(res, 400, { ok: false, message: 'Đường dẫn không hợp lệ.' }); }
    if (req.method === 'POST' && url.pathname === '/api/register') {
      let body;
      try { body = await readJson(req); }
      catch (err) {
        return sendJson(res, err instanceof RangeError ? 413 : 400, { ok: false, message: err.message });
      }
      // SIMULATION, not the actual time of a real WAN. Applied before server replies.
      await sleep(latencyMs);
      const result = validateRegistration(body);
      if (!result.ok) return sendJson(res, 400, { ok: false, message: 'Dữ liệu chưa hợp lệ.', errors: result.errors });
      registrationCount += 1;
      // Do not store / log passwords in this educational demo.
      return sendJson(res, 201, { ok: true, message: 'Đăng ký thành công (mô phỏng).', registrationId: registrationCount });
    }
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, message: 'Phương thức không được hỗ trợ.' });

    const route = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!['/index.html', '/app.js', '/style.css'].includes(route)) {
      return sendJson(res, 404, { ok: false, message: 'Không tìm thấy tài nguyên.' });
    }
    try {
      const file = await fs.readFile(path.join(PUBLIC_DIR, route.slice(1)), 'utf8');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(route)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(route === '/index.html' ? file.replace('{{LATENCY_MS}}', String(latencyMs)) : file);
    } catch {
      sendJson(res, 500, { ok: false, message: 'Không đọc được tập tin.' });
    }
  });
  server.latencyMs = latencyMs;
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  const server = createAppServer();
  server.on('error', err => {
    console.error(err.code === 'EADDRINUSE'
      ? `Cổng ${port} đang được sử dụng. Hãy đóng lần chạy trước rồi thử lại.`
      : err.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}`;
    console.log(`Lab 01: ${url}`);
    console.log(`Độ trễ phản hồi được mô phỏng: ${server.latencyMs} ms`);
    if (process.platform === 'win32' && process.stdout.isTTY && process.argv.includes('--open')) {
      exec(`start "" "${url}"`, err => {
        if (err) console.log(`Hãy mở ${url} trong trình duyệt.`);
      });
    }
  });
}
module.exports = { createAppServer };
