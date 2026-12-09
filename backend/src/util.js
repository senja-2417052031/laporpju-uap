const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[file.mimetype];
      cb(null, crypto.randomBytes(12).toString('hex') + ext);
    },
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(null, true);
    cb(new Error('Foto harus berformat JPG, PNG, atau WEBP.'));
  },
});

const KOTA = ['Kota Bandar Lampung'];
const KECAMATAN = ['Bumi Waras', 'Enggal', 'Kedamaian', 'Kedaton', 'Kemiling', 'Labuhan Ratu', 'Langkapura', 'Panjang', 'Rajabasa', 'Sukabumi',
  'Sukarame', 'Tanjung Karang Barat', 'Tanjung Karang Pusat', 'Tanjung Karang Timur', 'Tanjung Senang', 'Teluk Betung Barat',
  'Teluk Betung Selatan', 'Teluk Betung Timur', 'Teluk Betung Utara', 'Way Halim'];
const KATEGORI = ['mati_total', 'redup', 'berkedip', 'tiang_miring', 'kabel_terjuntai', 'panel_rusak'];
const URGENSI = ['normal', 'prioritas'];
const STATUS = ['menunggu', 'diproses', 'selesai', 'ditolak'];

function buatKode() {
  const d = new Date();
  const tgl = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `PJU-${tgl}-${crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4)}`;
}
function hapusFoto(url) {
  if (!url) return;
  fs.unlink(path.join(UPLOAD_DIR, path.basename(url)), () => {});
}

const emailValid = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const teleponValid = (s) => !s || /^(\+62|0)[0-9]{8,13}$/.test(s);
const passwordValid = (s) => typeof s === 'string' && s.length >= 8 && /[A-Za-z]/.test(s) && /[0-9]/.test(s);

// Kolom laporan untuk API. Nama kolom basis data mengikuti skema; alias dipakai oleh frontend.
const KOLOM = `l.id, l.kode_tiket AS kode, l.kota, l.kecamatan, l.kelurahan_patokan AS lokasi_detail, l.latitude, l.longitude,
  l.kategori_kerusakan AS kategori, l.urgensi, l.deskripsi, l.foto_url AS foto, l.status, l.catatan_admin AS catatan_petugas,
  l.created_at, l.updated_at`;

module.exports = { upload, UPLOAD_DIR, KOTA, KECAMATAN, KATEGORI, URGENSI, STATUS, buatKode, hapusFoto, emailValid, teleponValid, passwordValid, KOLOM };
