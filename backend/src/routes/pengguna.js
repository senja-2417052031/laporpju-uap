const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { wajibMasuk } = require('../middleware');
const { upload, KOTA, KECAMATAN, KATEGORI, URGENSI, STATUS, buatKode, hapusFoto, teleponValid, passwordValid, KOLOM } = require('../util');

router.use(wajibMasuk('pengguna'));
const SEL = `SELECT ${KOLOM} FROM laporan l`;

// Data beranda peta: ringkasan status, laporan terbaru beserta riwayat singkatnya.
router.get('/beranda', async (req, res, next) => {
  try {
    const [[s]] = await pool.query(
      `SELECT COUNT(*) total, SUM(status='menunggu') menunggu, SUM(status='diproses') diproses,
              SUM(status='selesai') selesai, SUM(status='ditolak') ditolak FROM laporan WHERE user_id = ?`, [req.user.id]);
    const [rows] = await pool.query(`${SEL} WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 15`, [req.user.id]);
    let riwayat = [];
    if (rows.length) {
      [riwayat] = await pool.query(
        'SELECT laporan_id, status_baru AS status, keterangan AS catatan, created_at FROM riwayat_status WHERE laporan_id IN (?) ORDER BY id', [rows.map((r) => r.id)]);
    }
    res.json({
      ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v || 0)])),
      laporan: rows.map((r) => ({ ...r, latitude: r.latitude === null ? null : Number(r.latitude), longitude: r.longitude === null ? null : Number(r.longitude),
        riwayat: riwayat.filter((x) => x.laporan_id === r.id) })),
    });
  } catch (e) { next(e); }
});

router.get('/ringkasan', async (req, res, next) => {
  try {
    const [[s]] = await pool.query(
      `SELECT COUNT(*) total, SUM(status='menunggu') menunggu, SUM(status='diproses') diproses,
              SUM(status='selesai') selesai, SUM(status='ditolak') ditolak FROM laporan WHERE user_id = ?`, [req.user.id]);
    const [terbaru] = await pool.query(`${SEL} WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 3`, [req.user.id]);
    res.json({ ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v || 0)])), terbaru });
  } catch (e) { next(e); }
});

// Notifikasi dalam aplikasi: perubahan status laporan yang dilakukan Admin.
router.get('/notifikasi', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.laporan_id, l.kode_tiket AS kode, r.status_baru AS status, r.keterangan AS catatan, r.created_at
       FROM riwayat_status r JOIN laporan l ON l.id = r.laporan_id
       WHERE l.user_id = ? AND r.diubah_oleh IS NOT NULL ORDER BY r.id DESC LIMIT 20`, [req.user.id]);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/laporan', async (req, res, next) => {
  try {
    const where = ['l.user_id = ?']; const p = [req.user.id];
    if (STATUS.includes(req.query.status)) { where.push('l.status = ?'); p.push(req.query.status); }
    if (KECAMATAN.includes(req.query.kecamatan)) { where.push('l.kecamatan = ?'); p.push(req.query.kecamatan); }
    if (req.query.q) { const q = `%${req.query.q}%`; where.push('(l.kode_tiket LIKE ? OR l.kelurahan_patokan LIKE ? OR l.deskripsi LIKE ?)'); p.push(q, q, q); }
    const [rows] = await pool.query(`${SEL} WHERE ${where.join(' AND ')} ORDER BY l.created_at DESC`, p);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/laporan/:id', async (req, res, next) => {
  try {
    const [[l]] = await pool.query(`${SEL} WHERE l.id = ? AND l.user_id = ?`, [req.params.id, req.user.id]);
    if (!l) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    const [riwayat] = await pool.query(
      `SELECT r.status_lama, r.status_baru AS status, r.keterangan AS catatan, r.created_at, u.nama AS admin
       FROM riwayat_status r LEFT JOIN users u ON u.id = r.diubah_oleh WHERE r.laporan_id = ? ORDER BY r.id`, [l.id]);
    res.json({ ...l, riwayat });
  } catch (e) { next(e); }
});

router.post('/laporan', (req, res, next) => {
  upload.single('foto')(req, res, async (err) => {
    if (err) return res.status(400).json({ pesan: err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran foto maksimal 3 MB.' : err.message });
    const fotoUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const gagal = (pesan) => { hapusFoto(fotoUrl); return res.status(400).json({ pesan }); };
    try {
      const b = req.body;
      const kelurahan = (b.kelurahan || '').trim(); const alamat = (b.alamat_detail || '').trim(); const deskripsi = (b.deskripsi || '').trim();
      const lat = b.latitude ? Number(b.latitude) : null; const lng = b.longitude ? Number(b.longitude) : null;
      if (!KOTA.includes(b.kota)) return gagal('Kota tidak dikenali.');
      if (!KECAMATAN.includes(b.kecamatan)) return gagal('Pilih kecamatan lokasi lampu.');
      if (kelurahan.length < 3) return gagal('Isi nama kelurahan.');
      if (alamat.length < 5) return gagal('Detail alamat atau patokan minimal 5 karakter.');
      if (!KATEGORI.includes(b.kategori)) return gagal('Pilih kategori kerusakan.');
      const urgensi = URGENSI.includes(b.urgensi) ? b.urgensi : 'normal';
      if (deskripsi.length < 10) return gagal('Deskripsi minimal 10 karakter.');
      if ((lat !== null || lng !== null) && (Number.isNaN(lat) || Number.isNaN(lng) || lat < -6 || lat > -5 || lng < 105 || lng > 106))
        return gagal('Koordinat berada di luar wilayah Bandar Lampung.');
      const lokasi = `Kel. ${kelurahan} — ${alamat}`.slice(0, 255);

      let kode, id;
      for (let i = 0; i < 5; i++) {
        kode = buatKode();
        try {
          const [r] = await pool.query(
            `INSERT INTO laporan (kode_tiket, user_id, kota, kecamatan, kelurahan_patokan, latitude, longitude, kategori_kerusakan, urgensi, deskripsi, foto_url)
             VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
            [kode, req.user.id, b.kota, b.kecamatan, lokasi, lat, lng, b.kategori, urgensi, deskripsi, fotoUrl]);
          id = r.insertId; break;
        } catch (e) { if (e.code !== 'ER_DUP_ENTRY') throw e; }
      }
      if (!id) throw new Error('Gagal membuat kode tiket.');
      await pool.query('INSERT INTO riwayat_status (laporan_id, status_lama, status_baru, keterangan) VALUES (?, NULL, "menunggu", "Laporan diterima.")', [id]);
      res.status(201).json({ id, kode });
    } catch (e) { hapusFoto(fotoUrl); next(e); }
  });
});

// Pengguna hanya boleh membatalkan laporan yang belum diverifikasi.
router.delete('/laporan/:id', async (req, res, next) => {
  try {
    const [[l]] = await pool.query('SELECT id, foto_url, status FROM laporan WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!l) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    if (l.status !== 'menunggu') return res.status(409).json({ pesan: 'Laporan yang sudah diproses tidak dapat dibatalkan.' });
    await pool.query('DELETE FROM laporan WHERE id = ?', [l.id]);
    hapusFoto(l.foto_url);
    res.json({ pesan: 'Laporan dibatalkan.' });
  } catch (e) { next(e); }
});

router.put('/profil', async (req, res, next) => {
  try {
    const nama = (req.body.nama || '').trim(); const telepon = (req.body.telepon || '').trim() || null;
    if (nama.length < 3) return res.status(400).json({ pesan: 'Nama lengkap minimal 3 karakter.' });
    if (!teleponValid(telepon)) return res.status(400).json({ pesan: 'Nomor telepon harus diawali 08 atau +62.' });
    await pool.query('UPDATE users SET nama = ?, no_telepon = ? WHERE id = ?', [nama, telepon, req.user.id]);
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
