SET NAMES utf8mb4;
SET time_zone = '+07:00';

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  no_telepon VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('pengguna','admin') NOT NULL DEFAULT 'pengguna',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS laporan (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  kode_tiket VARCHAR(20) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL,
  kota VARCHAR(60) NOT NULL DEFAULT 'Kota Bandar Lampung',
  kecamatan VARCHAR(60) NOT NULL,
  kelurahan_patokan VARCHAR(255) NOT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  kategori_kerusakan ENUM('mati_total','redup','berkedip','tiang_miring','kabel_terjuntai','panel_rusak') NOT NULL,
  urgensi ENUM('normal','prioritas') NOT NULL DEFAULT 'normal',
  deskripsi TEXT NOT NULL,
  foto_url VARCHAR(255) NULL,
  status ENUM('menunggu','diproses','selesai','ditolak') NOT NULL DEFAULT 'menunggu',
  catatan_admin VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_laporan_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_kecamatan (kecamatan),
  INDEX idx_user (user_id),
  INDEX idx_urgensi (urgensi)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS riwayat_status (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  laporan_id INT UNSIGNED NOT NULL,
  status_lama ENUM('menunggu','diproses','selesai','ditolak') NULL,
  status_baru ENUM('menunggu','diproses','selesai','ditolak') NOT NULL,
  keterangan VARCHAR(500) NULL,
  diubah_oleh INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_riwayat_laporan FOREIGN KEY (laporan_id) REFERENCES laporan(id) ON DELETE CASCADE,
  CONSTRAINT fk_riwayat_user FOREIGN KEY (diubah_oleh) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Akun awal. Kata sandi disimpan sebagai hash bcrypt.
INSERT INTO users (id, nama, email, no_telepon, password_hash, role) VALUES
(1, 'Admin LaporPJU', 'admin@laporpju.id', '0721000001', '$2a$10$KMA3DdU.8R0/6wgWthhvs.R5ofXnpmM7pGuxmnDtfZKEGf9f60.d6', 'admin'),
(2, 'Budi Santoso', 'budi@example.com', '081234567801', '$2a$10$uOjAUk6Hg0UH9rKhI6ym8Ozv9BnaTXpppgZofJ6hsehKrJ3sbpDe.', 'pengguna'),
(3, 'Siti Rahmawati', 'siti@example.com', '081234567802', '$2a$10$uOjAUk6Hg0UH9rKhI6ym8Ozv9BnaTXpppgZofJ6hsehKrJ3sbpDe.', 'pengguna');

INSERT INTO laporan (id, kode_tiket, user_id, kota, kecamatan, kelurahan_patokan, latitude, longitude, kategori_kerusakan, urgensi, deskripsi, status, catatan_admin, created_at) VALUES
(1,'PJU-20261101-A1B2',2,'Kota Bandar Lampung','Kedaton','Kel. Kedaton — Jl. Teuku Umar, depan ruko nomor 112, dekat halte',-5.4020000,105.2650000,'mati_total','normal','Lampu mati sejak tiga malam, jalan menjadi gelap dan rawan.','selesai','Lampu sudah diganti dan menyala normal.',DATE_SUB(NOW(), INTERVAL 20 DAY)),
(2,'PJU-20261102-C3D4',2,'Kota Bandar Lampung','Rajabasa','Kel. Rajabasa — Jl. Soekarno-Hatta, sebelum gerbang perumahan',-5.3650000,105.2420000,'berkedip','normal','Lampu berkedip terus pada malam hari dan mengganggu pengendara.','diproses','Tim lapangan dijadwalkan memeriksa lampu minggu ini.',DATE_SUB(NOW(), INTERVAL 6 DAY)),
(3,'PJU-20261103-E5F6',3,'Kota Bandar Lampung','Tanjung Karang Pusat','Kel. Pasir Gintung — Jl. Kartini, depan toko buku',-5.4290000,105.2610000,'redup','normal','Cahaya lampu sangat redup sehingga trotoar sulit terlihat.','menunggu',NULL,DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4,'PJU-20261104-G7H8',3,'Kota Bandar Lampung','Sukarame','Kel. Sukarame — Jl. Pulau Damar, gang masuk perumahan, dekat pos ronda RT 04',-5.3830000,105.3000000,'tiang_miring','prioritas','Tiang lampu miring setelah tertabrak kendaraan dan hampir roboh ke badan jalan.','diproses','Tiang perlu diganti, menunggu material.',DATE_SUB(NOW(), INTERVAL 9 DAY)),
(5,'PJU-20261105-J9K1',2,'Kota Bandar Lampung','Teluk Betung Utara','Kel. Pesawahan — Jl. Yos Sudarso, depan bengkel motor',-5.4380000,105.2560000,'kabel_terjuntai','prioritas','Kabel terjuntai rendah dan terlihat korslet saat hujan, rawan membahayakan pengendara.','menunggu',NULL,DATE_SUB(NOW(), INTERVAL 1 DAY)),
(6,'PJU-20261106-L2M3',3,'Kota Bandar Lampung','Way Halim','Kel. Way Halim Permai — Jl. Ryacudu, dekat minimarket',-5.3900000,105.2850000,'mati_total','normal','Dua tiang berurutan tidak menyala.','ditolak','Laporan ini duplikat dari tiket sebelumnya pada titik yang sama.',DATE_SUB(NOW(), INTERVAL 12 DAY)),
(7,'PJU-20261107-N4P5',2,'Kota Bandar Lampung','Kedaton','Kel. Kampung Baru — Jl. ZA Pagar Alam, dekat gerbang kampus',-5.3750000,105.2480000,'panel_rusak','normal','Pintu panel box lampu terbuka dan rusak, kabel di dalamnya terlihat.','menunggu',NULL,DATE_SUB(NOW(), INTERVAL 4 DAY)),
(8,'PJU-20261108-Q6R7',3,'Kota Bandar Lampung','Kemiling','Kel. Kemiling Permai — Jl. Pagar Alam, tikungan menurun',NULL,NULL,'redup','prioritas','Tikungan menurun menjadi sangat gelap, beberapa pengendara motor hampir terjatuh.','menunggu',NULL,DATE_SUB(NOW(), INTERVAL 3 DAY));

INSERT INTO riwayat_status (laporan_id, status_lama, status_baru, keterangan, diubah_oleh, created_at) VALUES
(1,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 20 DAY)),
(1,'menunggu','diproses','Petugas dijadwalkan ke lokasi.',1,DATE_SUB(NOW(), INTERVAL 18 DAY)),
(1,'diproses','selesai','Lampu sudah diganti dan menyala normal.',1,DATE_SUB(NOW(), INTERVAL 16 DAY)),
(2,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2,'menunggu','diproses','Tim lapangan dijadwalkan memeriksa lampu minggu ini.',1,DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 9 DAY)),
(4,'menunggu','diproses','Tiang perlu diganti, menunggu material.',1,DATE_SUB(NOW(), INTERVAL 7 DAY)),
(5,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 1 DAY)),
(6,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 12 DAY)),
(6,'menunggu','ditolak','Laporan ini duplikat dari tiket sebelumnya pada titik yang sama.',1,DATE_SUB(NOW(), INTERVAL 11 DAY)),
(7,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 4 DAY)),
(8,NULL,'menunggu','Laporan diterima.',NULL,DATE_SUB(NOW(), INTERVAL 3 DAY));
