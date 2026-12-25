// Crimson City multiplayer server (no npm packages needed)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = process.env.PORT || 3000, ROOT = __dirname, clients = new Map();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0];
  if (p === '/') p = '/index.html';
  // only the game files are public
  if (!['/index.html', '/manifest.json', '/game.js', '/mapdata.js', '/m4data.js', '/pdata.js'].includes(p)) { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(ROOT, p), (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] });
    res.end(data);
  });
});

function frame(op, data) {
  const n = data.length, head = n < 126 ? Buffer.from([0x80 | op, n]) : Buffer.from([0x80 | op, 126, n >> 8, n & 255]);
  return Buffer.concat([head, data]);
}
function broadcast(from, obj) {
  const f = frame(1, Buffer.from(JSON.stringify(obj)));
  for (const [id, s] of clients) if (id !== from && s.writableLength < 65536) s.write(f);
}

server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) return sock.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  sock.setNoDelay(true);
  sock.setTimeout(30000, () => sock.destroy());
  const id = crypto.randomBytes(6).toString('hex');
  clients.set(id, sock);
  let buf = Buffer.alloc(0);
  sock.on('data', d => {
    buf = Buffer.concat([buf, d]);
    while (buf.length >= 6) {
      let len = buf[1] & 127, off = 2;
      if (len === 126) { if (buf.length < 8) return; len = buf.readUInt16BE(2); off = 4; }
      if (len === 127 || len > 1000 || !(buf[1] & 128)) return sock.destroy();
      if (buf.length < off + 4 + len) return;
      const op = buf[0] & 15, mask = buf.subarray(off, off + 4);
      const body = Buffer.from(buf.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
      buf = buf.subarray(off + 4 + len);
      if (op === 8) return sock.end();
      if (op === 9) sock.write(frame(10, body.subarray(0, 125)));
      if (op === 1) try { const m = JSON.parse(body); if (Array.isArray(m)) broadcast(id, { id, s: m }); else sock.write(frame(1, Buffer.from(JSON.stringify({ pong: m.ping })))); } catch (e) {}
    }
  });
  sock.on('error', () => sock.destroy());
  sock.on('close', () => { clients.delete(id); broadcast(id, { left: id }); });
});

server.listen(PORT, () => console.log('Crimson City: http://localhost:' + PORT));
