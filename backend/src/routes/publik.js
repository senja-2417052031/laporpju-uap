const router = require('express').Router();
const { pool } = require('../db');
const { KOTA, KECAMATAN } = require('../util');

router.get('/wilayah', (req, res) => res.json({ kota: KOTA, kecamatan: KECAMATAN }));

router.get('/statistik', async (req, res, next) => {
  try {
    const [[s]] = await pool.query(
      `SELECT COUNT(*) total, SUM(status='selesai') selesai, SUM(status='diproses') diproses,
              COUNT(DISTINCT kecamatan) kecamatan FROM laporan`);
    res.json({ total: Number(s.total), selesai: Number(s.selesai || 0), diproses: Number(s.diproses || 0), kecamatan: Number(s.kecamatan) });
  } catch (e) { next(e); }
});

// Peta publik: hanya laporan yang sedang diproses atau selesai, tanpa data pelapor dan tanpa alamat rinci.
router.get('/peta', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT kategori_kerusakan AS kategori, status, kecamatan, latitude, longitude FROM laporan
       WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND status IN ('diproses','selesai')`);
    res.json(rows.map((r) => ({ ...r, latitude: Number(r.latitude), longitude: Number(r.longitude) })));
  } catch (e) { next(e); }
});

// Cek status tanpa login. Data pribadi pelapor tidak ditampilkan.
router.get('/lacak/:kode', async (req, res, next) => {
  try {
    const [[l]] = await pool.query(
      `SELECT id, kode_tiket AS kode, kategori_kerusakan AS kategori, urgensi, status, created_at, updated_at,
              kelurahan_patokan AS lokasi_detail, kecamatan FROM laporan WHERE kode_tiket = ?`, [req.params.kode.trim().toUpperCase()]);
    if (!l) return res.status(404).json({ pesan: 'Kode tiket tidak ditemukan. Periksa kembali penulisannya.' });
    const [riwayat] = await pool.query(
      'SELECT status_lama, status_baru AS status, keterangan AS catatan, created_at FROM riwayat_status WHERE laporan_id = ? ORDER BY id', [l.id]);
    delete l.id;
    res.json({ ...l, riwayat });
  } catch (e) { next(e); }
});

module.exports = router;
