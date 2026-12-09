<<<<<<< HEAD
# LaporPJU Bandar Lampung

Sistem informasi pelaporan dan pemantauan Penerangan Jalan Umum (PJU) di Kota Bandar Lampung.
Proyek UAP mata kuliah Cloud Computing, dijalankan sepenuhnya dengan Docker Compose.

## Tujuan aplikasi
Memudahkan warga melaporkan lampu jalan yang padam, redup, atau rusak, serta membantu Admin menindaklanjuti dan memantau laporan sampai selesai.

## Teknologi
React + Vite + Tailwind CSS (frontend, disajikan Nginx) · Node.js + Express + JWT (backend) · MySQL 8.0 (database) · Docker dan Docker Compose.

## Arsitektur
Tiga container pada jaringan `laporpju-net`:
```
Browser ──► frontend (Nginx :80, di host :8080)
                ├── /          → aplikasi React
                ├── /api/*     → backend:4000
                └── /uploads/* → backend:4000
backend ──► db:3306 (nama service MySQL, bukan localhost)
```
Volume permanen: `db_data` (MySQL) dan `uploads_data` (foto laporan). `db` memakai healthcheck, `backend` menunggu `db` sehat, `frontend` menunggu `backend` sehat.

## Struktur folder
```
laporpju/
├── compose.yaml
├── .env.example
├── database/init.sql      # tabel, data awal, 3 akun, 8 contoh laporan
├── backend/               # Dockerfile, src/ (routes: auth, publik, pengguna, admin)
└── frontend/              # Dockerfile, nginx.conf, src/
```

## Persyaratan
Docker Desktop (atau Docker Engine dengan Compose v2) dan port 8080 yang kosong.

## Menjalankan, langkah demi langkah
1. Ekstrak ZIP dan masuk ke foldernya (folder yang berisi `compose.yaml`).
2. Buat file `.env` dari contoh, lalu ubah nilainya:
   ```bash
   cp .env.example .env        # Windows PowerShell: copy .env.example .env
   ```
3. Bangun dan jalankan:
   ```bash
   docker compose up -d --build
   ```
4. Tunggu sekitar 1 menit, lalu periksa:
   ```bash
   docker compose ps                    # ketiga container healthy atau running
   docker compose logs backend --tail 10
   ```
5. Buka http://localhost:8080

## Akun awal
| Peran | Alamat masuk | Email | Kata sandi |
|---|---|---|---|
| Pengguna | `/login` (daftar di `/register`) | budi@example.com | Pengguna#2026 |
| Admin | `/admin/login` | admin@laporpju.id | Admin#2026 |

Halaman Admin tidak ditautkan di beranda, ketik alamatnya langsung.

## Fitur
**Pengguna** (`/pengguna`): beranda peta dengan panel melayang, statistik status dengan diagram cincin, linimasa status, formulir laporan (kota, 20 kecamatan, kelurahan, peta, kategori, urgensi, foto), laporkan lagi, draf tersimpan otomatis, cetak atau simpan PDF, riwayat dengan filter, notifikasi perubahan status, profil.
**Admin** (`/admin`): ringkasan (kartu, donat, tren 7 atau 30 hari), laporan masuk dengan filter dan pengurutan, panel tindak lanjut dengan peta dan foto, deteksi laporan ganda (radius 50 m), catatan siap pakai, ubah status massal, peta sebaran, ekspor CSV, status sistem.
**Umum:** cek status dengan kode tiket (`/lacak`) dan peta publik di beranda.

## Pemisahan Pengguna dan Admin
Rute, tampilan, dan token JWT dipisah. Backend memeriksa peran pada setiap endpoint: akun Pengguna ditolak (403) di `/api/admin/*`, akun Admin ditolak di `/api/pengguna/*`.

## Perintah pengelolaan
```bash
docker compose ps                    # container aktif
docker images                        # daftar image
docker compose logs -f backend       # log (ganti: db, frontend)
docker compose stop                  # hentikan, data tetap ada
docker compose start                 # jalankan lagi
docker compose up -d --build         # rebuild setelah kode diubah
docker compose down                  # hapus container, data tetap ada
docker compose down -v               # hapus container DAN data (reset database)
```

## Catatan
- Peta memakai tile OpenStreetMap dan CARTO, jadi browser perlu internet.
- `init.sql` hanya dijalankan saat volume `db_data` masih kosong.
- Jangan mengunggah file `.env` ke GitHub (sudah diabaikan oleh `.gitignore`).
=======
# laporpju-uap
Sistem pelaporan dan pemantauan lampu Penerangan Jalan Umum (PJU) Kota Bandar Lampung
>>>>>>> d12248a6994a49a9a418ea80503e90aec9d51570
