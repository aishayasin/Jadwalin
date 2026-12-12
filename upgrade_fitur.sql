-- Jalankan satu kali pada jadwalin_db yang sudah terpasang.
USE jadwalin_db;

CREATE TABLE IF NOT EXISTS kategori_kegiatan (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kategori VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_kategori_nama (nama_kategori)
) ENGINE=InnoDB;

INSERT IGNORE INTO kategori_kegiatan (nama_kategori) VALUES
('Rapat'), ('Pelatihan'), ('Sosial'), ('Lainnya');

ALTER TABLE agenda
  ADD COLUMN kategori_id INT UNSIGNED DEFAULT NULL,
  ADD COLUMN pic_id INT UNSIGNED DEFAULT NULL,
  ADD CONSTRAINT fk_agenda_kategori FOREIGN KEY (kategori_id) REFERENCES kategori_kegiatan(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_agenda_pic FOREIGN KEY (pic_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE agenda MODIFY status ENUM('Aktif','Nonaktif','Direncanakan','Berlangsung','Selesai','Batal') NOT NULL DEFAULT 'Direncanakan';
UPDATE agenda SET status = CASE status WHEN 'Aktif' THEN 'Direncanakan' WHEN 'Nonaktif' THEN 'Batal' ELSE status END;
ALTER TABLE agenda MODIFY status ENUM('Direncanakan','Berlangsung','Selesai','Batal') NOT NULL DEFAULT 'Direncanakan';
ALTER TABLE pendaftaran ADD COLUMN kehadiran ENUM('Belum','Hadir','Tidak Hadir') NOT NULL DEFAULT 'Belum';
