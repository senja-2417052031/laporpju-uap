const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { wajibMasuk } = require('../middleware');
const { upload, KATEGORI, STATUS, buatKode, hapusFoto, teleponValid, passwordValid } = require('../util');

router.use(wajibMasuk('warga'));

const SEL = `SELECT l.id, l.kode, l.kategori, l.status, l.lokasi_detail, l.patokan, l.nomor_tiang, l.latitude, l.longitude,
  l.deskripsi, l.foto, l.catatan_petugas, l.created_at, l.updated_at, k.nama AS kecamatan, l.kecamatan_id
  FROM laporan l JOIN kecamatan k ON k.id = l.kecamatan_id`;

router.get('/ringkasan', async (req, res, next) => {
  try {
    const [[s]] = await pool.query(
      `SELECT COUNT(*) total, SUM(status='menunggu') menunggu, SUM(status='diproses') diproses,
              SUM(status='selesai') selesai, SUM(status='ditolak') ditolak FROM laporan WHERE user_id = ?`, [req.user.id]);
    const [terbaru] = await pool.query(`${SEL} WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 3`, [req.user.id]);
    const angka = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v || 0)]));
    res.json({ ...angka, terbaru });
  } catch (e) { next(e); }
});

router.get('/laporan', async (req, res, next) => {
  try {
    const where = ['l.user_id = ?']; const p = [req.user.id];
    if (STATUS.includes(req.query.status)) { where.push('l.status = ?'); p.push(req.query.status); }
    if (req.query.q) { where.push('(l.kode LIKE ? OR l.lokasi_detail LIKE ? OR l.deskripsi LIKE ?)'); const q = `%${req.query.q}%`; p.push(q, q, q); }
    const [rows] = await pool.query(`${SEL} WHERE ${where.join(' AND ')} ORDER BY l.created_at DESC`, p);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/laporan/:id', async (req, res, next) => {
  try {
    const [[l]] = await pool.query(`${SEL} WHERE l.id = ? AND l.user_id = ?`, [req.params.id, req.user.id]);
    if (!l) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    const [riwayat] = await pool.query('SELECT status, catatan, created_at FROM riwayat_status WHERE laporan_id = ? ORDER BY id', [l.id]);
    res.json({ ...l, riwayat });
  } catch (e) { next(e); }
});

router.post('/laporan', (req, res, next) => {
  upload.single('foto')(req, res, async (err) => {
    if (err) return res.status(400).json({ pesan: err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran foto maksimal 3 MB.' : err.message });
    const foto = req.file ? req.file.filename : null;
    const gagal = (pesan) => { hapusFoto(foto); return res.status(400).json({ pesan }); };
    try {
      const b = req.body;
      const kecamatan_id = Number(b.kecamatan_id);
      const lokasi = (b.lokasi_detail || '').trim();
      const deskripsi = (b.deskripsi || '').trim();
      const lat = b.latitude ? Number(b.latitude) : null;
      const lng = b.longitude ? Number(b.longitude) : null;
      if (!kecamatan_id) return gagal('Pilih kecamatan lokasi lampu.');
      const [[kec]] = await pool.query('SELECT id FROM kecamatan WHERE id = ?', [kecamatan_id]);
      if (!kec) return gagal('Kecamatan tidak dikenali.');
      if (lokasi.length < 5) return gagal('Detail lokasi minimal 5 karakter (nama jalan dan nomor/ciri tempat).');
      if (!KATEGORI.includes(b.kategori)) return gagal('Pilih kategori kerusakan.');
      if (deskripsi.length < 10) return gagal('Deskripsi minimal 10 karakter.');
      if ((lat !== null || lng !== null) && (Number.isNaN(lat) || Number.isNaN(lng) || lat < -6 || lat > -5 || lng < 105 || lng > 106))
        return gagal('Koordinat berada di luar wilayah Bandar Lampung.');

      let kode, id;
      for (let i = 0; i < 5; i++) {
        kode = buatKode();
        try {
          const [r] = await pool.query(
            `INSERT INTO laporan (kode, user_id, kecamatan_id, lokasi_detail, patokan, nomor_tiang, latitude, longitude, kategori, deskripsi, foto)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
            [kode, req.user.id, kecamatan_id, lokasi, (b.patokan || '').trim() || null, (b.nomor_tiang || '').trim() || null, lat, lng, b.kategori, deskripsi, foto]);
          id = r.insertId; break;
        } catch (e) { if (e.code !== 'ER_DUP_ENTRY') throw e; }
      }
      if (!id) throw new Error('Gagal membuat kode laporan.');
      await pool.query('INSERT INTO riwayat_status (laporan_id, status, catatan) VALUES (?, "menunggu", "Laporan diterima.")', [id]);
      res.status(201).json({ id, kode });
    } catch (e) { hapusFoto(foto); next(e); }
  });
});

// Warga hanya boleh membatalkan laporan yang belum diverifikasi.
router.delete('/laporan/:id', async (req, res, next) => {
  try {
    const [[l]] = await pool.query('SELECT id, foto, status FROM laporan WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!l) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    if (l.status !== 'menunggu') return res.status(409).json({ pesan: 'Laporan yang sudah diproses tidak dapat dibatalkan.' });
    await pool.query('DELETE FROM laporan WHERE id = ?', [l.id]);
    hapusFoto(l.foto);
    res.json({ pesan: 'Laporan dibatalkan.' });
  } catch (e) { next(e); }
});

router.put('/profil', async (req, res, next) => {
  try {
    const nama = (req.body.nama || '').trim(); const telepon = (req.body.telepon || '').trim() || null;
    if (nama.length < 3) return res.status(400).json({ pesan: 'Nama lengkap minimal 3 karakter.' });
    if (!teleponValid(telepon)) return res.status(400).json({ pesan: 'Nomor telepon harus diawali 08 atau +62.' });
    await pool.query('UPDATE users SET nama = ?, telepon = ? WHERE id = ?', [nama, telepon, req.user.id]);
    res.json({ user: { ...req.user, nama, telepon } });
  } catch (e) { next(e); }
});

router.put('/password', async (req, res, next) => {
  try {
    const [[u]] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!(await bcrypt.compare(req.body.lama || '', u.password_hash))) return res.status(400).json({ pesan: 'Kata sandi lama tidak sesuai.' });
    if (!passwordValid(req.body.baru)) return res.status(400).json({ pesan: 'Kata sandi baru minimal 8 karakter dan mengandung huruf serta angka.' });
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(req.body.baru, 10), req.user.id]);
    res.json({ pesan: 'Kata sandi berhasil diubah.' });
  } catch (e) { next(e); }
});

module.exports = router;
