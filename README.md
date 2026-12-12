# Jadwalin

<p align="center">
  <img src="logojadwalin.png" alt="Logo Jadwalin" width="110">
</p>

<h3 align="center">Aplikasi Pengelolaan Jadwal Kegiatan Organisasi</h3>

Jadwalin adalah aplikasi web untuk membantu organisasi mengatur agenda kegiatan, mengelola anggota, mencatat pendaftaran dan kehadiran peserta, serta melihat laporan kegiatan dalam satu tempat.

## Fitur

### Admin

- Melihat ringkasan kegiatan, anggota, dan agenda hari ini di Dashboard.
- Menambah, melihat, mengubah, menghapus, mencari, dan memfilter agenda.
- Mengatur tanggal, waktu, lokasi, kategori, penanggung jawab (PIC), deskripsi, dan status kegiatan.
- Mengelola data anggota dan status keanggotaannya.
- Mengelola kategori kegiatan.
- Melihat peserta yang terdaftar pada agenda dan mencatat kehadiran mereka.
- Melihat laporan kegiatan berdasarkan rentang tanggal, kategori, dan status.
- Melihat rekap jumlah kegiatan dan peserta per bulan, kategori, dan kegiatan.

### Anggota

- Membuat akun dan masuk ke aplikasi.
- Melihat agenda terdekat dan agenda lainnya di Dashboard.
- Membuka detail agenda tanpa meninggalkan Dashboard.
- Mendaftar atau membatalkan pendaftaran kegiatan yang masih menerima peserta.
- Melihat informasi profil.
- Mengatur ulang kata sandi dengan verifikasi username dan NIM atau email yang terdaftar.

## Teknologi

- **Frontend:** HTML, CSS, dan JavaScript.
- **Backend:** PHP dengan PDO untuk mengakses database.
- **Database:** MySQL atau MariaDB.
- **Server lokal:** XAMPP atau Laragon.

Tidak diperlukan proses build frontend atau instalasi package Node.js.

## Pratinjau

[**Buka pratinjau Jadwalin**](https://aishayasin.github.io/Jadwalin/)

GitHub Pages hanya menyajikan file statis. Halaman login dapat dilihat, tetapi login, penyimpanan data, dan fitur lain yang memanggil PHP memerlukan server PHP dan database. Untuk mencoba aplikasi secara penuh, jalankan secara lokal mengikuti langkah di bawah.

## Menjalankan secara lokal

### Kebutuhan

- XAMPP atau Laragon dengan Apache, PHP, dan MySQL/MariaDB.
- Browser web modern.

### Langkah instalasi

1. Salin atau clone folder proyek ke direktori web server, misalnya `C:\xampp\htdocs\jadwalin`.
2. Buka XAMPP Control Panel, lalu jalankan **Apache** dan **MySQL**.
3. Buka phpMyAdmin di `http://localhost/phpmyadmin`.
4. Pilih tab **Import**, pilih file `jadwalin.sql`, lalu jalankan import. File ini membuat database `jadwalin_db`, tabel, akun contoh, kategori, dan agenda contoh.
5. Pastikan pengaturan database di `config.php` sesuai dengan server lokal. Setelan bawaan menggunakan host `localhost`, database `jadwalin_db`, user `root`, dan password kosong.
6. Buka `http://localhost/jadwalin/halaman.html` di browser. Di Windows, file `Buka Jadwalin.bat` juga dapat digunakan untuk membuka alamat tersebut.

> Jika sudah memiliki database dari versi lama, gunakan `upgrade_fitur.sql` satu kali untuk menambahkan struktur fitur baru. Jangan jalankan file upgrade setelah membuat database baru dengan `jadwalin.sql`.

### Akun contoh

| Peran | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `password` |
| Anggota | `anggota` | `password` |

Akun tersebut hanya untuk instalasi contoh lokal. Ganti kata sandinya sebelum menggunakan data sendiri.

## Alur penggunaan

1. Admin masuk dan menyiapkan kategori serta data anggota.
2. Admin menambahkan agenda dan menentukan kategori, PIC, jadwal, lokasi, deskripsi, dan status.
3. Anggota masuk untuk melihat agenda, membuka detail, lalu mendaftar.
4. Admin membuka daftar peserta pada agenda dan memperbarui status kehadiran.
5. Admin membuka menu **Laporan** untuk memfilter dan melihat rekap kegiatan.

## Struktur database

Database `jadwalin_db` menggunakan empat tabel utama:

- `users` menyimpan akun admin dan anggota.
- `kategori_kegiatan` menyimpan kategori agenda.
- `agenda` menyimpan jadwal, lokasi, PIC, kategori, deskripsi, dan status kegiatan.
- `pendaftaran` menghubungkan anggota dengan agenda dan menyimpan status kehadiran.

## API

Frontend mengirim permintaan ke endpoint PHP di folder yang sama dengan `halaman.html`.

| Endpoint | Fungsi |
| --- | --- |
| `login.php` | Memeriksa username dan kata sandi. |
| `register.php` | Membuat akun anggota baru. |
| `lupa_password.php` | Mengatur ulang kata sandi anggota. |
| `anggota.php` | Membaca dan mengelola data anggota. |
| `agenda.php` | Membaca dan mengelola agenda. |
| `kategori.php` | Membaca dan mengelola kategori kegiatan. |
| `pendaftaran.php` | Mengelola pendaftaran peserta dan kehadiran. |
| `laporan.php` | Menghasilkan rekap kegiatan sesuai filter. |

## Struktur proyek

```text
jadwalin/
├── halaman.html          # Halaman login dan antarmuka aplikasi
├── halaman.css           # Gaya tampilan
├── halaman.js            # Navigasi, tampilan, dan permintaan API
├── logojadwalin.png      # Logo aplikasi
├── config.php            # Koneksi database dan helper API
├── login.php             # Endpoint login
├── register.php          # Endpoint pendaftaran akun
├── lupa_password.php     # Endpoint reset kata sandi
├── anggota.php           # Endpoint data anggota
├── agenda.php            # Endpoint agenda
├── kategori.php          # Endpoint kategori
├── pendaftaran.php       # Endpoint peserta dan kehadiran
├── laporan.php           # Endpoint laporan
├── jadwalin.sql          # Skema database baru dan data contoh
└── upgrade_fitur.sql     # Upgrade database versi lama
```

## Catatan keamanan

Jadwalin saat ini ditujukan untuk pembelajaran dan penggunaan lokal. Endpoint API belum menerapkan autentikasi sesi atau pembatasan akses admin di sisi server. Jangan gunakan aplikasi ini di hosting publik dengan data pribadi atau data organisasi sungguhan sebelum menambahkan perlindungan autentikasi dan otorisasi yang sesuai. Jangan memakai akun contoh untuk sistem produksi.