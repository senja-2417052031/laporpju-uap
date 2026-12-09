const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { buatToken, wajibMasuk, batasiLogin } = require('../middleware');
const { emailValid, teleponValid, passwordValid } = require('../util');

const aman = (u) => ({ id: u.id, nama: u.nama, email: u.email, telepon: u.no_telepon ?? u.telepon ?? null, role: u.role });

router.post('/register', async (req, res, next) => {
  try {
    const nama = (req.body.nama || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const telepon = (req.body.telepon || '').trim() || null;
    if (nama.length < 3) return res.status(400).json({ pesan: 'Nama lengkap minimal 3 karakter.' });
    if (!emailValid(email)) return res.status(400).json({ pesan: 'Format email tidak valid.' });
    if (!teleponValid(telepon)) return res.status(400).json({ pesan: 'Nomor telepon harus diawali 08 atau +62.' });
    if (!passwordValid(req.body.password)) return res.status(400).json({ pesan: 'Kata sandi minimal 8 karakter dan mengandung huruf serta angka.' });
    const [[ada]] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (ada) return res.status(409).json({ pesan: 'Email sudah terdaftar. Silakan masuk.' });
    const hash = await bcrypt.hash(req.body.password, 10);
    const [r] = await pool.query('INSERT INTO users (nama, email, no_telepon, password_hash, role) VALUES (?,?,?,?, "pengguna")', [nama, email, telepon, hash]);
    const user = { id: r.insertId, nama, email, telepon, role: 'pengguna' };
    res.status(201).json({ token: buatToken(user), user });
  } catch (e) { next(e); }
});

async function masuk(req, res, next, role) {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const [[u]] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const cocok = u && (await bcrypt.compare(req.body.password || '', u.password_hash));
    // Pesan sama untuk email salah, kata sandi salah, atau peran tidak sesuai.
    if (!cocok || u.role !== role) return res.status(401).json({ pesan: 'Email atau kata sandi tidak sesuai.' });
    res.json({ token: buatToken(u), user: aman(u) });
  } catch (e) { next(e); }
}

router.post('/login', batasiLogin, (req, res, next) => masuk(req, res, next, 'pengguna'));
router.post('/admin/login', batasiLogin, (req, res, next) => masuk(req, res, next, 'admin'));
router.get('/me', wajibMasuk(), (req, res) => res.json({ user: aman(req.user) }));

module.exports = router;
