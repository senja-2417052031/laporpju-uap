require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { tungguDatabase } = require('./db');
const { UPLOAD_DIR } = require('./util');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/kesehatan', (req, res) => res.json({ ok: true }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/publik', require('./routes/publik'));
app.use('/api/pengguna', require('./routes/pengguna'));
app.use('/api/admin', require('./routes/admin'));

app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ pesan: 'Terjadi kesalahan pada server. Silakan coba lagi.' });
});

const PORT = Number(process.env.PORT || 4000);
// Server baru menerima permintaan setelah MySQL siap.
tungguDatabase()
  .then(() => app.listen(PORT, () => console.log(`[server] LaporPJU backend berjalan di port ${PORT}`)))
  .catch((e) => { console.error(e.message); process.exit(1); });
