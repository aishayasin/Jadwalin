# Jadwalin

Jadwalin adalah aplikasi web untuk mengatur agenda kegiatan organisasi. Admin bisa mengelola kegiatan dan anggota, sedangkan anggota bisa melihat agenda dan mendaftar kegiatan.

## Fitur

- Admin dapat mengelola agenda, anggota, dan kategori kegiatan.
- Admin dapat melihat peserta dan mencatat kehadiran.
- Laporan kegiatan dapat difilter berdasarkan tanggal, kategori, dan status.
- Anggota dapat melihat detail agenda, mendaftar, dan membatalkan pendaftaran.
- Anggota dapat membuat akun, masuk, dan mengatur ulang kata sandi.

## Menjalankan aplikasi

Aplikasi menggunakan PHP dan MySQL, jadi perlu dijalankan lewat XAMPP atau Laragon. Letakkan folder proyek di `htdocs`, nyalakan Apache dan MySQL, lalu import `jadwalin.sql` lewat phpMyAdmin. Setelah itu buka `http://localhost/jadwalin/halaman.html`.

Akun contoh setelah import database:
- Admin: `admin` / `password`
- Anggota: `anggota` / `password`

Tidak perlu proses build atau install package Node.js. GitHub Pages hanya untuk melihat tampilan; login dan fitur yang memakai database perlu server PHP dan MySQL.

## Catatan keamanan

Akun di atas hanya untuk percobaan. Ganti password jika memakai data sendiri. Aplikasi ini masih untuk belajar dan belum cocok dipakai di internet dengan data asli.

Preview: [Jadwalin](https://aishayasin.github.io/Jadwalin/)