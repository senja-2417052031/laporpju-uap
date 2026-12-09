const jwt = require('jsonwebtoken');
const { pool } = require('./db');

const SECRET = () => process.env.JWT_SECRET || 'rahasia-pengembangan';

function buatToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, SECRET(), { expiresIn: process.env.JWT_EXPIRES || '8h' });
}

// Memeriksa token dan peran. Akun Pengguna tidak bisa melewati pemeriksaan role 'admin'.
function wajibMasuk(role) {
  return async (req, res, next) => {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (!token) return res.status(401).json({ pesan: 'Silakan masuk terlebih dahulu.' });
    let payload;
    try {
      payload = jwt.verify(token, SECRET());
    } catch {
      return res.status(401).json({ pesan: 'Sesi telah berakhir. Silakan masuk kembali.' });
    }
    try {
      const [[u]] = await pool.query('SELECT id, nama, email, no_telepon AS telepon, role FROM users WHERE id = ?', [payload.id]);
      if (!u) return res.status(401).json({ pesan: 'Akun tidak ditemukan. Silakan masuk kembali.' });
      if (role && u.role !== role) return res.status(403).json({ pesan: 'Akun Anda tidak memiliki akses ke halaman ini.' });
      req.user = u;
      next();
    } catch (e) {
      next(e);
    }
  };
}

// Pembatas percobaan masuk sederhana (per IP + email) di memori.
const percobaan = new Map();
function batasiLogin(req, res, next) {
  const kunci = `${req.ip}|${(req.body.email || '').toLowerCase()}`;
  const sekarang = Date.now();
  const rec = (percobaan.get(kunci) || []).filter((t) => sekarang - t < 15 * 60 * 1000);
  if (rec.length >= 10) return res.status(429).json({ pesan: 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.' });
  rec.push(sekarang);
  percobaan.set(kunci, rec);
  res.on('finish', () => { if (res.statusCode < 400) percobaan.delete(kunci); });
  next();
}

module.exports = { buatToken, wajibMasuk, batasiLogin };
