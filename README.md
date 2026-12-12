# Jadwalin

<p align="center">
  <img src="logojadwalin.png" alt="Logo Jadwalin" width="110">
</p>

<h3 align="center">Aplikasi untuk Mengatur Jadwal Kegiatan Organisasi</h3>

Jadwalin adalah aplikasi web sederhana untuk membantu organisasi mengatur kegiatan. Lewat aplikasi ini, admin bisa membuat agenda dan mengelola anggota. Anggota bisa melihat kegiatan, membuka detailnya, lalu mendaftar.

## Fitur Jadwalin

### Untuk admin

- Melihat ringkasan kegiatan, jumlah anggota, dan agenda hari ini.
- Membuat dan mengatur agenda kegiatan.
- Mengisi tanggal, jam, lokasi, kategori, PIC, deskripsi, dan status kegiatan.
- Mengelola data anggota.
- Membuat dan mengubah kategori kegiatan.
- Melihat daftar peserta yang mendaftar.
- Mencatat peserta yang hadir atau tidak hadir.
- Melihat laporan kegiatan berdasarkan tanggal, kategori, dan status.

### Untuk anggota

- Membuat akun dan masuk ke aplikasi.
- Melihat agenda terdekat dan agenda lainnya.
- Melihat detail kegiatan langsung dari Dashboard.
- Mendaftar atau membatalkan pendaftaran kegiatan.
- Melihat informasi profil.
- Mengatur ulang kata sandi menggunakan username dan NIM atau email yang terdaftar.

## Teknologi yang dipakai

- HTML, CSS, dan JavaScript untuk tampilan aplikasi.
- PHP untuk menghubungkan aplikasi dengan database.
- MySQL atau MariaDB untuk menyimpan data.
- XAMPP atau Laragon untuk menjalankan aplikasi di komputer.

Aplikasi ini tidak perlu proses build dan tidak perlu install package Node.js.

## Preview

Kamu bisa membuka [preview Jadwalin di GitHub Pages](https://aishayasin.github.io/Jadwalin/).

Di preview ini, halaman login dan tampilannya bisa dilihat. Fitur login, pendaftaran, dan data kegiatan belum bisa dipakai karena GitHub Pages tidak menjalankan PHP atau database. Kalau ingin mencoba semua fiturnya, jalankan aplikasi di komputer menggunakan XAMPP atau Laragon.

## Cara menjalankan di komputer

### Yang perlu disiapkan

- XAMPP atau Laragon yang sudah memiliki Apache, PHP, dan MySQL/MariaDB.
- Browser seperti Chrome, Edge, atau Firefox.

### Langkah-langkah

1. Download atau clone repository ini ke folder web server. Contohnya `C:\xampp\htdocs\jadwalin`.
2. Buka XAMPP, lalu nyalakan **Apache** dan **MySQL**.
3. Buka `http://localhost/phpmyadmin`.
4. Pilih menu **Import**, pilih file `jadwalin.sql`, lalu klik tombol untuk mulai mengimpor database.
5. Pastikan database `jadwalin_db` sudah muncul di phpMyAdmin.
6. Buka `config.php` kalau pengaturan MySQL di komputer kamu berbeda. Setelan awalnya memakai host `localhost`, database `jadwalin_db`, username `root`, dan password kosong.
7. Buka `http://localhost/jadwalin/halaman.html` di browser.

Di Windows, kamu juga bisa menjalankan file `Buka Jadwalin.bat` untuk membuka halaman aplikasi.

> File `jadwalin.sql` dipakai untuk instalasi baru. Kalau kamu sudah punya database dari versi lama, jalankan `upgrade_fitur.sql` satu kali. Jangan jalankan file upgrade setelah mengimpor database baru.

## Akun contoh

Setelah mengimpor database, kamu bisa mencoba akun berikut:

- Admin: username `admin`, password `password`.
- Anggota: username `anggota`, password `password`.

Akun ini hanya untuk mencoba aplikasi di komputer sendiri. Ganti password-nya kalau kamu mulai memakai data milikmu.

## Cara memakai aplikasi

1. Admin masuk ke aplikasi.
2. Admin membuat kategori dan menambahkan data anggota jika diperlukan.
3. Admin membuat agenda baru dan mengisi informasi kegiatannya.
4. Anggota masuk, melihat agenda, lalu memilih kegiatan yang ingin diikuti.
5. Admin membuka daftar peserta untuk mencatat kehadiran.
6. Admin melihat menu **Laporan** untuk melihat ringkasan kegiatan.

## Database

Jadwalin menyimpan data di database `jadwalin_db`. Di dalamnya ada beberapa tabel:

- `users` untuk menyimpan akun admin dan anggota.
- `agenda` untuk menyimpan informasi kegiatan.
- `kategori_kegiatan` untuk menyimpan kategori kegiatan.
- `pendaftaran` untuk menyimpan pendaftaran anggota dan status kehadiran.

## File penting

- `halaman.html`, `halaman.css`, dan `halaman.js` berisi tampilan dan interaksi aplikasi.
- `logojadwalin.png` adalah logo yang dipakai di halaman.
- `config.php` berisi pengaturan koneksi database.
- `login.php`, `register.php`, dan `lupa_password.php` mengatur login, pendaftaran akun, dan reset password.
- `agenda.php`, `anggota.php`, dan `kategori.php` mengatur data kegiatan, anggota, dan kategori.
- `pendaftaran.php` mengatur peserta kegiatan dan kehadiran.
- `laporan.php` menyiapkan data untuk halaman laporan.
- `jadwalin.sql` berisi database awal dan beberapa data contoh.
- `upgrade_fitur.sql` dipakai untuk memperbarui database dari versi lama.

## Catatan

Jadwalin saat ini cocok untuk belajar dan dicoba di komputer sendiri. Sebelum dipakai untuk data organisasi sungguhan atau dipasang di internet, aplikasinya perlu ditambah pengamanan akun dan pembatasan hak akses. Jangan gunakan password contoh untuk akun asli.