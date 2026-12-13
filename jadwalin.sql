-- ============================================================
--  Database Jadwalin
--  Cara pakai: phpMyAdmin -> tab "Import" -> pilih file jadwalin.sql -> Import
-- ============================================================

CREATE DATABASE IF NOT EXISTS jadwalin_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE jadwalin_db;

-- Tabel pengguna: hanya dua peran, admin dan user (anggota)
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username    VARCHAR(50)  NOT NULL,
  password    VARCHAR(255) NOT NULL,          -- hash bcrypt, bukan teks asli
  role        ENUM('admin','user') NOT NULL DEFAULT 'user',
  nama        VARCHAR(100) NOT NULL,
  nim         VARCHAR(20)  DEFAULT NULL,
  jabatan     VARCHAR(50)  DEFAULT NULL,
  email       VARCHAR(100) DEFAULT NULL,
  telepon     VARCHAR(20)  DEFAULT NULL,
  status      ENUM('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_nim (nim)
) ENGINE=InnoDB;

-- Tabel agenda
CREATE TABLE IF NOT EXISTS kategori_kegiatan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kategori VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_kategori_nama (nama_kategori)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS agenda (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kegiatan VARCHAR(150) NOT NULL,
  tanggal       DATE NOT NULL,
  jam_mulai     TIME NOT NULL,
  jam_selesai   TIME NOT NULL,
  lokasi        VARCHAR(150) NOT NULL,
  kategori_id   INT UNSIGNED DEFAULT NULL,
  pic_id        INT UNSIGNED DEFAULT NULL,
  deskripsi     TEXT,
  status        ENUM('Direncanakan','Berlangsung','Selesai','Batal') NOT NULL DEFAULT 'Direncanakan',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_agenda_tanggal (tanggal),
  CONSTRAINT fk_agenda_kategori FOREIGN KEY (kategori_id) REFERENCES kategori_kegiatan(id) ON DELETE SET NULL,
  CONSTRAINT fk_agenda_pic FOREIGN KEY (pic_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Tabel pendaftaran (anggota mendaftar ke agenda)
CREATE TABLE IF NOT EXISTS pendaftaran (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  agenda_id   INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  kehadiran   ENUM('Belum','Hadir','Tidak Hadir') NOT NULL DEFAULT 'Belum',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pendaftaran (agenda_id, user_id),
  CONSTRAINT fk_pend_agenda FOREIGN KEY (agenda_id) REFERENCES agenda(id) ON DELETE CASCADE,
  CONSTRAINT fk_pend_user   FOREIGN KEY (user_id)   REFERENCES users(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- Data awal. Password kedua akun: password (segera ganti setelah login pertama)
INSERT INTO users (username, password, role, nama, nim, jabatan, email, telepon, status) VALUES
('admin', '$2y$12$fAKRA0HdAUni0yux5XV4o.8Hkxyfc4XzgVfQtXRQiNG/iOStav3By', 'admin', 'Admin', NULL,  'Administrator', 'admin@gmail.com', NULL, 'Aktif'),
('anggota', '$2y$12$fAKRA0HdAUni0yux5XV4o.8Hkxyfc4XzgVfQtXRQiNG/iOStav3By', 'user',  'Aisha', '123', 'Anggota',       NULL,              NULL, 'Aktif')
ON DUPLICATE KEY UPDATE password = IF(password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', VALUES(password), password);

INSERT IGNORE INTO kategori_kegiatan (nama_kategori) VALUES
('Rapat'), ('Pelatihan'), ('Sosial'), ('Lainnya');

INSERT INTO agenda (nama_kegiatan, tanggal, jam_mulai, jam_selesai, lokasi, deskripsi, status)
SELECT seed.nama_kegiatan, seed.tanggal, seed.jam_mulai, seed.jam_selesai,
       seed.lokasi, seed.deskripsi, seed.status
FROM (
  SELECT 'Rapat Koordinasi' AS nama_kegiatan, '2026-12-14' AS tanggal,
         '09:00:00' AS jam_mulai, '11:00:00' AS jam_selesai,
         'Ruang Rapat' AS lokasi,
         'Rapat koordinasi untuk membahas rencana kegiatan selanjutnya' AS deskripsi,
         'Direncanakan' AS status
  UNION ALL
  SELECT 'Pelatihan Organisasi', '2026-12-17', '08:00:00', '12:00:00',
         'Aula', 'Pelatihan dasar organisasi untuk seluruh anggota', 'Direncanakan'
  UNION ALL
  SELECT 'Bakti Sosial', '2026-12-26', '08:00:00', '12:00:00',
         'Kampung Melati', 'Kegiatan bakti sosial bersama warga sekitar', 'Direncanakan'
) AS seed
WHERE NOT EXISTS (
  SELECT 1
  FROM agenda existing
  WHERE existing.nama_kegiatan = seed.nama_kegiatan
    AND existing.tanggal = seed.tanggal
    AND existing.jam_mulai = seed.jam_mulai
    AND existing.lokasi = seed.lokasi
);
