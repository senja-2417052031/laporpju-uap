require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // MySQL 8 memakai caching_sha2_password; koneksi TLS (sertifikat internal Docker) menghindari galat PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED.
  ssl: { rejectUnauthorized: false },
  timezone: '+07:00',
  dateStrings: true,
});

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// Menunggu MySQL siap, lalu memastikan data awal (init.sql) sudah ada.
async function tungguDatabase(maks = 40, jeda = 3000) {
  for (let i = 1; i <= maks; i++) {
    try {
      const [rows] = await pool.query('SELECT COUNT(*) AS n FROM users');
      console.log(`[db] Terhubung. Jumlah akun: ${rows[0].n}`);
      return;
    } catch (e) {
      console.log(`[db] Menunggu MySQL (${i}/${maks}): ${e.code || e.message}`);
      await tunggu(jeda);
    }
  }
  throw new Error('MySQL tidak dapat dihubungi. Periksa konfigurasi .env.');
}

module.exports = { pool, tungguDatabase };
