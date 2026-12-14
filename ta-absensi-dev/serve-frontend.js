// Server statis ringan untuk paket frontend E-Absensi (TA_Brian_Laravel).
// Halaman .html dipetakan ke resources/views/*.blade.php dan aset diambil dari public/.
// Tidak ada kode frontend yang diubah; semua URL tetap sama seperti aslinya.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'e-absensi-frontend');
const VIEWS = path.join(ROOT, 'resources', 'views');
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.FRONTEND_PORT || 8000);
const HOST = process.env.FRONTEND_HOST || '127.0.0.1';

const PAGES = {
  '/': 'index.blade.php',
  '/index.html': 'index.blade.php',
  '/login.html': 'login.blade.php',
  '/beranda.html': 'beranda.blade.php',
  '/detailakun.html': 'detailakun.blade.php',
  '/tambahakun.html': 'tambahakun.blade.php',
  '/ubahakun.html': 'ubahakun.blade.php',
};

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.php': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

function sendFile(res, file, status = 200) {
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(status, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Bad Request');
    return;
  }

  if (PAGES[pathname]) {
    sendFile(res, path.join(VIEWS, PAGES[pathname]));
    return;
  }

  // Cegah path traversal, lalu layani aset dari folder public/.
  const safe = path.normalize(pathname).replace(/^([/\\])+/, '');
  const target = path.join(PUBLIC, safe);
  if (!target.startsWith(PUBLIC + path.sep) && target !== PUBLIC) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }
  sendFile(res, target);
});

server.listen(PORT, HOST, () => {
  console.log(`Frontend E-Absensi berjalan di http://${HOST}:${PORT}`);
  console.log(`Backend API: http://localhost:8080 (lihat public/config.js)`);
});
