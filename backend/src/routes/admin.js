const router = require('express').Router();
const os = require('os');
const fs = require('fs');
const path = require('path');
const { pool } = require('../db');
const { wajibMasuk } = require('../middleware');
const { STATUS, KATEGORI, URGENSI, KECAMATAN, KOLOM, UPLOAD_DIR } = require('../util');

router.use(wajibMasuk('admin'));

const SEL = `SELECT ${KOLOM}, u.nama AS pelapor, u.no_telepon AS telepon_pelapor, u.email AS email_pelapor
  FROM laporan l JOIN users u ON u.id = l.user_id`;

function filter(q) {
  const where = ['1=1']; const p = [];
  if (STATUS.includes(q.status)) { where.push('l.status = ?'); p.push(q.status); }
  if (KATEGORI.includes(q.kategori)) { where.push('l.kategori_kerusakan = ?'); p.push(q.kategori); }
  if (URGENSI.includes(q.urgensi)) { where.push('l.urgensi = ?'); p.push(q.urgensi); }
  if (KECAMATAN.includes(q.kecamatan)) { where.push('l.kecamatan = ?'); p.push(q.kecamatan); }
  if (q.q) { const s = `%${q.q}%`; where.push('(l.kode_tiket LIKE ? OR l.kelurahan_patokan LIKE ? OR u.nama LIKE ?)'); p.push(s, s, s); }
  return { sql: where.join(' AND '), p };
}
const URUTAN = {
  terbaru: 'l.created_at DESC',
  terlama: 'l.created_at ASC',
  urgensi: "FIELD(l.urgensi,'prioritas','normal'), l.created_at DESC",
};

router.get('/ringkasan', async (req, res, next) => {
  try {
    const hari = Number(req.query.hari) === 30 ? 30 : 7;
    const [[s]] = await pool.query(
      `SELECT COUNT(*) total, SUM(status='menunggu') menunggu, SUM(status='diproses') diproses,
              SUM(status='selesai') selesai, SUM(status='ditolak') ditolak,
              SUM(urgensi='prioritas' AND status IN ('menunggu','diproses')) prioritas_aktif FROM laporan`);
    const [perKecamatan] = await pool.query(
      `SELECT kecamatan AS nama, COUNT(*) jumlah, SUM(status IN ('menunggu','diproses')) aktif
       FROM laporan GROUP BY kecamatan ORDER BY jumlah DESC, kecamatan LIMIT 10`);
    const [perKategori] = await pool.query('SELECT kategori_kerusakan AS kategori, COUNT(*) jumlah FROM laporan GROUP BY kategori_kerusakan ORDER BY jumlah DESC');
    const [tren] = await pool.query(
      `SELECT DATE(created_at) tanggal, COUNT(*) jumlah FROM laporan
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY) GROUP BY DATE(created_at) ORDER BY tanggal`, [hari - 1]);
    const [antrean] = await pool.query(`${SEL} WHERE l.status = 'menunggu' ORDER BY FIELD(l.urgensi,'prioritas','normal'), l.created_at ASC LIMIT 5`);
    res.json({ ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v || 0)])),
      perKecamatan: perKecamatan.map((r) => ({ ...r, jumlah: Number(r.jumlah), aktif: Number(r.aktif || 0) })), perKategori, tren: tren.map((t) => ({ tanggal: t.tanggal, jumlah: Number(t.jumlah) })), hari, antrean });
  } catch (e) { next(e); }
});

router.get('/laporan/ekspor', async (req, res, next) => {
  try {
    const { sql, p } = filter(req.query);
    const [rows] = await pool.query(`${SEL} WHERE ${sql} ORDER BY l.created_at DESC`, p);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    const kepala = ['Kode Tiket', 'Tanggal', 'Pelapor', 'Telepon', 'Kota', 'Kecamatan', 'Kelurahan dan Patokan', 'Kategori', 'Urgensi', 'Status', 'Latitude', 'Longitude', 'Catatan Admin'];
    const baris = rows.map((r) => [r.kode, r.created_at, r.pelapor, r.telepon_pelapor, r.kota, r.kecamatan, r.lokasi_detail, r.kategori, r.urgensi, r.status, r.latitude, r.longitude, r.catatan_petugas].map(esc).join(','));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-pju.csv"');
    res.send('\uFEFF' + [kepala.join(','), ...baris].join('\r\n'));
  } catch (e) { next(e); }
});

router.get('/laporan', async (req, res, next) => {
  try {
    const { sql, p } = filter(req.query);
    const halaman = Math.max(1, Number(req.query.halaman) || 1); const batas = 10;
    const urut = URUTAN[req.query.urut] || URUTAN.terbaru;
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) total FROM laporan l JOIN users u ON u.id = l.user_id WHERE ${sql}`, p);
    const [rows] = await pool.query(`${SEL} WHERE ${sql} ORDER BY ${urut} LIMIT ? OFFSET ?`, [...p, batas, (halaman - 1) * batas]);
    res.json({ data: rows, total: Number(total), halaman, batas });
  } catch (e) { next(e); }
});

// Status sistem: kesehatan backend dan database, untuk pemantauan dan demo arsitektur tiga container.
router.get('/sistem', async (req, res, next) => {
  try {
    const mulai = Date.now(); let db;
    try {
      const [[v]] = await pool.query('SELECT VERSION() AS versi');
      const latensi = Date.now() - mulai;
      const [[c]] = await pool.query('SELECT (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM laporan) laporan, (SELECT COUNT(*) FROM riwayat_status) riwayat');
      db = { ok: true, versi: v.versi, latensi, host: process.env.DB_HOST, nama: process.env.DB_NAME,
        jumlah: { users: Number(c.users), laporan: Number(c.laporan), riwayat: Number(c.riwayat) } };
    } catch (e) { db = { ok: false, galat: e.code || e.message }; }
    const foto = { jumlah: 0, ukuranKB: 0 };
    try {
      const berkas = fs.readdirSync(UPLOAD_DIR); foto.jumlah = berkas.length;
      foto.ukuranKB = Math.round(berkas.reduce((a, n) => a + fs.statSync(path.join(UPLOAD_DIR, n)).size, 0) / 1024);
    } catch { /* folder kosong atau belum ada */ }
    res.json({
      backend: { ok: true, node: process.version, uptimeDetik: Math.round(process.uptime()), hostname: os.hostname(), port: Number(process.env.PORT || 4000) },
      database: db, foto, waktuServer: new Date().toISOString(),
    });
  } catch (e) { next(e); }
});

// Rincian kartu Status Sistem. Semua route statis '/sistem/...' ditaruh sebelum route dinamis '/laporan/:id'.
router.get('/sistem/akun', async (req, res, next) => {
  try {
    const [perPeran] = await pool.query('SELECT role AS peran, COUNT(*) jumlah FROM users GROUP BY role');
    const [terbaru] = await pool.query('SELECT id, nama, email, role AS peran, created_at FROM users ORDER BY id DESC LIMIT 10');
    res.json({ perPeran: perPeran.map((r) => ({ peran: r.peran, jumlah: Number(r.jumlah) })), terbaru });
  } catch (e) { next(e); }
});

router.get('/sistem/laporan', async (req, res, next) => {
  try {
    const [perStatus] = await pool.query('SELECT status, COUNT(*) jumlah FROM laporan GROUP BY status');
    const [perUrgensi] = await pool.query('SELECT urgensi, COUNT(*) jumlah FROM laporan GROUP BY urgensi');
    const [terbaru] = await pool.query(`SELECT ${KOLOM} FROM laporan l ORDER BY l.created_at DESC LIMIT 8`);
    res.json({
      perStatus: perStatus.map((r) => ({ status: r.status, jumlah: Number(r.jumlah) })),
      perUrgensi: perUrgensi.map((r) => ({ urgensi: r.urgensi, jumlah: Number(r.jumlah) })),
      terbaru: terbaru.map((r) => ({ id: r.id, kode: r.kode, kategori: r.kategori, kecamatan: r.kecamatan, status: r.status, urgensi: r.urgensi, created_at: r.created_at })),
    });
  } catch (e) { next(e); }
});

router.get('/sistem/riwayat', async (req, res, next) => {
  try {
    const [perStatus] = await pool.query('SELECT status_baru AS status, COUNT(*) jumlah FROM riwayat_status GROUP BY status_baru');
    const [terbaru] = await pool.query(
      `SELECT r.id, r.laporan_id, l.kode_tiket AS kode, r.status_lama, r.status_baru AS status, r.keterangan AS catatan, r.created_at, u.nama AS admin
       FROM riwayat_status r JOIN laporan l ON l.id = r.laporan_id LEFT JOIN users u ON u.id = r.diubah_oleh ORDER BY r.id DESC LIMIT 10`);
    res.json({ perStatus: perStatus.map((r) => ({ status: r.status, jumlah: Number(r.jumlah) })), terbaru });
  } catch (e) { next(e); }
});

// Daftar file di folder uploads, dicocokkan dengan laporan. File tanpa laporan dan laporan tanpa file ditandai.
router.get('/sistem/foto', async (req, res, next) => {
  try {
    const [terkait] = await pool.query('SELECT id, kode_tiket AS kode, foto_url FROM laporan WHERE foto_url IS NOT NULL');
    const peta = new Map(terkait.map((r) => [path.basename(r.foto_url), r]));
    let semua = []; let galatFolder = null;
    try {
      semua = fs.readdirSync(UPLOAD_DIR).map((nama) => {
        const st = fs.statSync(path.join(UPLOAD_DIR, nama));
        if (!st.isFile()) return null;
        const l = peta.get(nama);
        return { nama, ukuranKB: Math.max(1, Math.round(st.size / 1024)), diunggah: st.mtime.toISOString(), url: `/uploads/${encodeURIComponent(nama)}`, laporan: l ? { id: l.id, kode: l.kode } : null };
      }).filter(Boolean).sort((a, b) => b.diunggah.localeCompare(a.diunggah));
    } catch { galatFolder = 'Folder uploads tidak dapat dibaca.'; }
    const ada = new Set(semua.map((f) => f.nama));
    res.json({
      jumlah: semua.length, ukuranKB: semua.reduce((a, f) => a + f.ukuranKB, 0), tanpaLaporan: semua.filter((f) => !f.laporan).length,
      berkas: semua.slice(0, 100), galatFolder,
      hilang: terkait.filter((r) => !ada.has(path.basename(r.foto_url))).map((r) => ({ id: r.id, kode: r.kode, foto: r.foto_url })),
    });
  } catch (e) { next(e); }
});

// Laporan lain dalam radius 50 meter (kemungkinan duplikat).
router.get('/laporan/:id/serupa', async (req, res, next) => {
  try {
    const [[t]] = await pool.query('SELECT id, latitude, longitude FROM laporan WHERE id = ?', [req.params.id]);
    if (!t) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    if (t.latitude === null || t.longitude === null) return res.json([]);
    const lat = Number(t.latitude); const lng = Number(t.longitude);
    const [rows] = await pool.query(
      `SELECT ${KOLOM}, ROUND(6371000 * ACOS(LEAST(1, COS(RADIANS(?)) * COS(RADIANS(l.latitude)) * COS(RADIANS(l.longitude) - RADIANS(?))
         + SIN(RADIANS(?)) * SIN(RADIANS(l.latitude))))) AS jarak
       FROM laporan l WHERE l.id <> ? AND l.latitude IS NOT NULL AND l.longitude IS NOT NULL
       HAVING jarak <= 50 ORDER BY jarak ASC LIMIT 5`, [lat, lng, lat, t.id]);
    res.json(rows.map((r) => ({ id: r.id, kode: r.kode, kategori: r.kategori, status: r.status, jarak: Number(r.jarak) })));
  } catch (e) { next(e); }
});

// Semua laporan yang memiliki koordinat, untuk peta sebaran.
router.get('/peta', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${KOLOM} FROM laporan l WHERE l.latitude IS NOT NULL AND l.longitude IS NOT NULL ORDER BY l.created_at DESC`);
    res.json(rows.map((r) => ({ id: r.id, kode: r.kode, kategori: r.kategori, status: r.status, urgensi: r.urgensi,
      kecamatan: r.kecamatan, lokasi_detail: r.lokasi_detail, latitude: Number(r.latitude), longitude: Number(r.longitude) })));
  } catch (e) { next(e); }
});

// Ubah status beberapa laporan sekaligus. Riwayat tetap dicatat per laporan.
router.patch('/laporan-massal/status', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const ids = [...new Set((Array.isArray(req.body.ids) ? req.body.ids : []).map(Number).filter(Number.isInteger))];
    const { status } = req.body; const catatan = (req.body.catatan || '').trim();
    if (ids.length === 0) return res.status(400).json({ pesan: 'Pilih minimal satu laporan.' });
    if (ids.length > 50) return res.status(400).json({ pesan: 'Maksimal 50 laporan dalam sekali proses.' });
    if (!STATUS.includes(status)) return res.status(400).json({ pesan: 'Status tidak valid.' });
    if (['ditolak', 'selesai'].includes(status) && catatan.length < 5)
      return res.status(400).json({ pesan: 'Isi catatan (minimal 5 karakter) untuk status Selesai atau Ditolak.' });
    if (catatan.length > 500) return res.status(400).json({ pesan: 'Catatan maksimal 500 karakter.' });
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT id, status, catatan_admin FROM laporan WHERE id IN (?) FOR UPDATE', [ids]);
    let diubah = 0;
    for (const l of rows) {
      if (l.status === status) continue;
      await conn.query('UPDATE laporan SET status = ?, catatan_admin = ? WHERE id = ?', [status, catatan || l.catatan_admin, l.id]);
      await conn.query('INSERT INTO riwayat_status (laporan_id, status_lama, status_baru, keterangan, diubah_oleh) VALUES (?,?,?,?,?)',
        [l.id, l.status, status, catatan || null, req.user.id]);
      diubah++;
    }
    await conn.commit();
    res.json({ diubah, dilewati: ids.length - diubah, pesan: `${diubah} laporan diperbarui${ids.length - diubah ? `, ${ids.length - diubah} dilewati karena statusnya sudah sama atau tidak ditemukan` : ''}.` });
  } catch (e) { await conn.rollback(); next(e); } finally { conn.release(); }
});

router.get('/laporan/:id', async (req, res, next) => {
  try {
    const [[l]] = await pool.query(`${SEL} WHERE l.id = ?`, [req.params.id]);
    if (!l) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' });
    const [riwayat] = await pool.query(
      `SELECT r.status_lama, r.status_baru AS status, r.keterangan AS catatan, r.created_at, u.nama AS admin
       FROM riwayat_status r LEFT JOIN users u ON u.id = r.diubah_oleh WHERE r.laporan_id = ? ORDER BY r.id`, [l.id]);
    res.json({ ...l, riwayat });
  } catch (e) { next(e); }
});

// Mengubah status dan/atau urgensi. Setiap perubahan dicatat di riwayat_status beserta nama admin.
router.patch('/laporan/:id/status', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { status } = req.body; const catatan = (req.body.catatan || '').trim();
    if (!STATUS.includes(status)) return res.status(400).json({ pesan: 'Status tidak valid.' });
    const urgensi = URGENSI.includes(req.body.urgensi) ? req.body.urgensi : null;
    if (['ditolak', 'selesai'].includes(status) && catatan.length < 5)
      return res.status(400).json({ pesan: 'Isi catatan penanganan (minimal 5 karakter) untuk status Selesai atau Ditolak.' });
    if (catatan.length > 500) return res.status(400).json({ pesan: 'Catatan maksimal 500 karakter.' });
    await conn.beginTransaction();
    const [[l]] = await conn.query('SELECT id, status, urgensi, catatan_admin FROM laporan WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!l) { await conn.rollback(); return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' }); }
    const urgensiBaru = urgensi || l.urgensi;
    if (status === l.status && urgensiBaru === l.urgensi && !catatan) { await conn.rollback(); return res.status(400).json({ pesan: 'Tidak ada perubahan untuk disimpan.' }); }
    await conn.query('UPDATE laporan SET status = ?, urgensi = ?, catatan_admin = ? WHERE id = ?', [status, urgensiBaru, catatan || l.catatan_admin, l.id]);
    let ket = catatan;
    if (urgensiBaru !== l.urgensi) ket = `${ket ? ket + ' ' : ''}(Urgensi diubah menjadi ${urgensiBaru === 'prioritas' ? 'Prioritas' : 'Normal'}.)`;
    await conn.query('INSERT INTO riwayat_status (laporan_id, status_lama, status_baru, keterangan, diubah_oleh) VALUES (?,?,?,?,?)',
      [l.id, l.status, status, ket || null, req.user.id]);
    await conn.commit();
    res.json({ pesan: 'Perubahan disimpan dan tercatat di riwayat.' });
  } catch (e) { await conn.rollback(); next(e); } finally { conn.release(); }
});

module.exports = router;
